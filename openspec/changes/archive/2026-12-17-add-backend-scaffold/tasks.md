# Tasks

## 1. 工程脚手架与构建基线

- [x] 1.1 在 `backend/` 创建 Maven 工程骨架：`pom.xml` 继承 `spring-boot-starter-parent:4.2.0`，Java release `27`，坐标 `com.example:backend`，引入 `spring-boot-starter-webmvc`、`spring-boot-starter-validation`、`spring-boot-starter-actuator`、`spring-boot-starter-test`、`spring-boot-starter-webmvc-test` 与 `springdoc-openapi-starter-webmvc-ui:3.3.0`；验证 `.\mvnw.cmd -DskipTests compile` 成功。
- [x] 1.2 生成并提交 Maven Wrapper，固定 Apache Maven `3.10.2`（`mvnw`、`mvnw.cmd`、`.mvn/wrapper/`）；验证 `.mvn/wrapper/maven-wrapper.properties` 的发行版地址指向 `apache-maven-3.10.2` 且 `.\mvnw.cmd -v` 显示 Maven 3.10.2。
- [x] 1.3 添加 `BackendApplication` 主类与 `application.yml`、`application-dev.yml`、`application-test.yml`、`application-prod.yml`（默认 profile `dev`、端口 `8080`、仅暴露 `health`、dev/test 开启接口文档、prod 关闭）；验证 `.\mvnw.cmd test` 可正常启动测试引擎并执行成功（此时无失败用例）。

## 2. 统一响应与全局异常处理（TDD）

- [x] 2.1 先编写统一响应与全局异常处理的失败测试：未知路径返回 HTTP 404 且 `code=40400`；未预期异常返回 HTTP 500、`code=50000` 且响应不含堆栈信息；参数校验异常返回 HTTP 400、`code=40000` 及字段错误列表；验证运行 `.\mvnw.cmd test` 时这些用例先失败（红）。
- [x] 2.2 实现 `ErrorCode`、`ApiResponse<T>`、`BusinessException` 与 `GlobalExceptionHandler`，使 2.1 的测试通过；验证 `.\mvnw.cmd test` 相关用例转绿。
- [x] 2.3 为 `GlobalExceptionHandler` 补充 `BusinessException` 分支的测试（业务错误码与消息原样映射）；验证新增测试通过且不破坏既有用例。

## 3. 示例接口、接口文档与健康检查

- [x] 3.1 先编写示例接口的 MockMvc 失败测试：`GET /api/v1/ping` 返回 HTTP 200 且响应体为 `{"code":0,"message":"success","data":"pong"}`；`POST /api/v1/echo` 提交 `{"message":"hello"}` 返回 `data.message=hello`；提交 `{"message":""}` 返回 HTTP 400、`code=40000` 且 `data` 含 `message` 字段错误；验证测试先失败（红）。
- [x] 3.2 实现 `PingController`、`EchoController`、`EchoService`、`EchoRequest`、`EchoResponse` 与参数校验注解，使 3.1 测试转绿；验证 `.\mvnw.cmd test` 相关用例通过。
- [x] 3.3 添加接口文档与健康检查的测试：`dev` 下 `GET /v3/api-docs` 返回 200 且包含 `/api/v1/ping`；`GET /actuator/health` 返回 200 且 `status=UP`；`prod` profile 下 `GET /v3/api-docs` 返回 404；验证这些测试全部通过。

## 4. 验证门禁、文档同步与集成验收

- [x] 4.1 扩展 `harness/verify.ps1`：检测到 `backend/mvnw.cmd`（或 `backend/mvnw`）时执行后端测试，失败计入退出码；验证通过时 `./harness/verify.ps1` 退出码为 0，构造失败用例时退出码非 0（验证后还原）。
- [x] 4.2 同步更新 `AGENTS.md`（技术栈、目录地图与常用命令）和 `README.md`（后端构建/运行/测试命令与目录结构）；验证照文档执行 `.\mvnw.cmd test` 与 `./harness/verify.ps1` 均成功。
- [x] 4.3 完成集成验收：`backend/` 下 `.\mvnw.cmd test` 全部通过；`.\mvnw.cmd spring-boot:run` 启动后实测 `GET /api/v1/ping`、`POST /api/v1/echo`、`GET /actuator/health`、`GET /v3/api-docs` 符合规格；根目录 `./harness/verify.ps1` 退出码为 0。

## Workflow follow-up

- 评审通过后执行 `/openspec-archive-change` 归档本变更，将 `backend-foundation` 规格合并进 `openspec/specs/`。
- 后续变更再规划前端技术栈与数据访问层。
