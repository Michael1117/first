# Proposal: add-backend-scaffold

## Why

项目目前只有 OpenSpec 与 Harness 脚手架，没有可运行的后端代码。需要先建立一套标准化的 Spring Boot 后端开发基线，统一构建工具链、接口约定、异常处理、参数校验与测试方式，让后续业务模块和前端联调有稳定的起点。

## What Changes

- 新建 `backend/` Maven 工程：Spring Boot 4.2.0、Java 27、Maven Wrapper 锁定 3.10.2。
- 提供分层代码结构（controller / service / dto / common）与 `GET /api/v1/ping` 示例接口。
- 定义统一响应体 `ApiResponse<T>` 与全局异常处理（参数校验失败、接口不存在、未预期异常）。
- 启用 Bean Validation，提供 `POST /api/v1/echo` 示例校验接口。
- 集成 springdoc-openapi 3.3.0（Swagger UI）与 Actuator 健康检查。
- 建立 dev / test / prod 配置与 MockMvc 测试基线，保证 `mvnw test` 可通过。
- 扩展 `harness/verify.ps1` 对后端执行 Maven 测试校验，并同步 `AGENTS.md`、`README.md` 中的技术栈与命令。

## Capabilities

### New Capabilities
- `backend-foundation`: 后端服务运行基线，包括构建与版本锁定、统一响应、全局异常处理、请求参数校验、接口文档、健康检查、环境配置与测试规范。

### Modified Capabilities
（无）

## Out of Scope

- 前端工程与前端技术栈选型（后续单独变更）。
- 数据库、ORM、数据源与迁移脚本。
- 登录认证与授权（Spring Security / JWT）。
- Docker 镜像、CI/CD 流水线。
- 具体业务模块与业务表设计。

## Impact

- 新增 `backend/` 目录及 Maven Wrapper、源码、配置、测试。
- 修改 `harness/verify.ps1`（增加后端校验步骤）、`AGENTS.md`、`README.md`。
- 新增依赖：Spring Boot Web MVC、Validation、Actuator、springdoc-openapi 3.3.0、测试 starter（JUnit 6 / MockMvc）。
- 不涉及任何已有生产代码或数据。
