# Design

## Context

参见 proposal.md 的 Why。当前约束：

- 仓库只有 OpenSpec 骨架、Harness 脚本与技能，没有任何业务代码；本次同时是后端首个代码基线。
- 本机 JDK 为 27.0.1.1，Maven 为 3.10.2；Spring Boot 最新稳定版为 4.2.0（兼容 Java 27）。
- Spring Boot 4 已模块化并重命名部分 starter：Web 使用 `spring-boot-starter-webmvc`，Web 测试使用 `spring-boot-starter-webmvc-test`，测试使用 `spring-boot-starter-test`（JUnit 6 / MockMvc）。
- 前端与持久化明确不在本次范围；无数据库意味着无需 Testcontainers 与数据源配置。
- 文档与规格使用 zh-CN；仅结构标题与 SHALL/MUST 关键字保留英文。

## Goals / Non-Goals

**Goals:**

- 交付可运行、可测试、可被 `harness/verify.ps1` 验证的纯 Web 后端基线。
- 固化统一响应、错误码、全局异常处理与参数校验约定，作为后续前后端联调的接口契约。
- 固定 JDK / Maven / Spring Boot 版本，保证本机与协作者环境可复现。

**Non-Goals:**

- 不引入数据库、ORM、缓存、消息队列等中间件。
- 不引入 Spring Security / JWT，不实现用户体系。
- 不建 Maven 多模块聚合工程；先保持单模块，后续按需拆分。
- 不做 Docker、CI/CD 流水线与前端工程。

## Decisions

### 1. 工程形态与包结构

采用单 Maven 模块 `backend/`，按职责分层组织包：

```text
backend/
├── pom.xml
├── mvnw, mvnw.cmd, .mvn/wrapper/
└── src/
    ├── main/java/com/example/backend/
    │   ├── BackendApplication.java
    │   ├── common/api/        # ApiResponse<T>, ErrorCode
    │   ├── common/exception/  # BusinessException, GlobalExceptionHandler
    │   ├── config/            # OpenAPI / 其他 Bean 配置
    │   ├── controller/        # PingController, EchoController
    │   ├── service/           # EchoService
    │   └── dto/               # EchoRequest, EchoResponse
    ├── main/resources/
    │   ├── application.yml
    │   ├── application-dev.yml
    │   ├── application-test.yml
    │   └── application-prod.yml
    └── test/java/com/example/backend/...
```

备选：Maven 多模块（`api` / `service` / `common`）。当前只有一个部署单元且无数据库，多模块只会增加维护成本，故不采用。

### 2. 版本与构建工具固定

- Spring Boot `4.2.0`（父 POM 统一管理依赖版本，不手写第三方版本）。
- Java `27`（`maven.compiler.release=27`），与 `JAVA_HOME` 一致。
- Maven Wrapper 固定 Apache Maven `3.10.2`（最新 GA 3.10.3 的前一版，与本机一致）；提交 `mvnw`、`mvnw.cmd` 与 `.mvn/wrapper/`。
- 统一入口：Windows 用 `mvnw.cmd`，其他平台用 `./mvnw`。

备选：使用全局 Maven 或最新 3.10.3。拒绝原因分别是环境不可复现，以及与用户指定的“最新版本前一个版本”不符。

### 3. 统一响应与错误码

`ApiResponse<T>` 使用 Java `record`：`{ code, message, data }`。

- 成功：`code=0`，`message="success"`，HTTP 200。
- 校验失败/请求错误：`code=40000`，HTTP 400，`data` 为字段错误列表 `[{field, message}]`。
- 资源不存在：`code=40400`，HTTP 404。
- 未预期异常：`code=50000`，HTTP 500，`message` 为通用提示。
- 后续业务错误通过 `BusinessException(ErrorCode, String message)` 扩展，错误码集中定义在 `ErrorCode` 枚举。

不引入 Lombok：JDK 27 下 Lombok 兼容性存在风险，DTO 与响应体使用 `record` 即可；依赖注入使用构造器注入。

### 4. 全局异常处理

`GlobalExceptionHandler` 使用 `@RestControllerAdvice` 集中处理：

- `MethodArgumentNotValidException` / `BindException` → 提取字段错误，返回 40000。
- `NoResourceFoundException` / `NoHandlerFoundException` → 返回 40400。
- `BusinessException` → 映射其 `ErrorCode`。
- `Exception` → 服务端记录完整日志（含堆栈），响应仅返回通用提示，避免泄露内部细节。

### 5. API 文档与健康检查

- 接口文档：`org.springdoc:springdoc-openapi-starter-webmvc-ui:3.3.0`（官方声明 3.x 兼容 Spring Boot 4）。
- `dev` / `test` 启用文档，`prod` 关闭（`springdoc.api-docs.enabled=false`、`springdoc.swagger-ui.enabled=false`）。
- Actuator 仅暴露 `health` 端点：`management.endpoints.web.exposure.include=health`。

### 6. 环境配置

- `application.yml`：公共配置（应用名、默认 `spring.profiles.active: dev`、端口 `8080`、Actuator、springdoc）。
- `application-dev.yml`：开发配置（文档开启、详细日志）。
- `application-test.yml`：测试配置（文档关闭或静默，避免测试干扰）。
- `application-prod.yml`：生产配置（关闭文档、仅暴露必要端点、错误信息精简）。

测试统一使用 `test` profile，避免与本机开发配置耦合。

### 7. 验证方式与测试策略

- **单元/切片测试**：使用 `@WebMvcTest` + `MockMvc`（`spring-boot-starter-webmvc-test`）覆盖：
  - `GET /api/v1/ping` 统一成功响应；
  - `POST /api/v1/echo` 合法与非法参数（校验失败结构）；
  - 未知路径 404 的统一错误响应；
  - 控制器抛未预期异常时的 500 响应（通过 mock service 注入异常，使用 `@MockitoBean`）。
- **上下文与端点测试**：`@SpringBootTest` 验证应用上下文加载、`/actuator/health` 返回 `UP`；必要时用 `@AutoConfigureMockMvc` 或随机端口测试接口文档与 prod 关闭行为。
- **门禁集成**：扩展 `harness/verify.ps1`，检测到 `backend/mvnw.cmd`（或 `mvnw`）时执行测试，退出码非 0 则门禁失败；保留 `openspec validate --all --strict`。
- **手工验收**：`cd backend; .\mvnw.cmd test` 全绿；`.\mvnw.cmd spring-boot:run` 后分别访问 `/api/v1/ping`、`/v3/api-docs`、`/actuator/health`。

### 8. 文档同步

技术栈确定后同步更新 `AGENTS.md` 第 7 节、`README.md` 的目录结构与常用命令（补充 `backend/` 的构建、运行、测试命令），保证 Harness 入口与实际工程一致。

## Risks / Trade-offs

- [Spring Boot 4.2.0 与 springdoc 3.3.0 存在兼容不确定性] → 使用官方 BOM + springdoc 官方兼容矩阵版本；首个任务即运行 `mvnw test` 与启动冒烟验证，失败则回退到经实测兼容的 springdoc 3.x 补丁版本。
- [Spring Boot 4 的 starter 名称与旧教程不同，易误用 `spring-boot-starter-web`] → 设计明确采用 `spring-boot-starter-webmvc` 与 `spring-boot-starter-webmvc-test`，并在任务中给出依赖清单。
- [Maven Wrapper 首次执行需要联网下载 Maven 3.10.2 与依赖] → 提交 wrapper 配置；失败时可临时用本机同版本 Maven 3.10.2 生成/校验。
- [无 Lombok 导致样板代码增多] → 用 Java record 与构造器注入抵消；不引入额外注解处理器风险。
- [暂无数据库与安全模块，未来接入需要改配置] → 当前包结构与 DTO 边界已预留，后续以独立 change 增量接入。

## Migration Plan

全新代码，无数据迁移。回滚方式：删除 `backend/` 目录，并还原 `harness/verify.ps1`、`AGENTS.md`、`README.md` 中本次追加的内容。
