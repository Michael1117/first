# backend-foundation Specification

## Purpose

定义 Spring Boot 后端服务的运行基线：统一的响应与错误约定、请求校验、接口文档、健康检查、环境配置以及可复现的构建与测试验证方式，为后续业务模块提供稳定的起步契约。

## Requirements

### Requirement: 统一成功响应格式
系统 SHALL 对所有成功的 API 响应返回统一的 JSON 结构，包含 `code`、`message`、`data` 三个字段，其中 `code` 为 `0` 表示成功。

#### Scenario: 示例接口返回统一成功响应
- **WHEN** 客户端调用 `GET /api/v1/ping`
- **THEN** 返回 HTTP 200，响应体为 `{"code":0,"message":"success","data":"pong"}`

### Requirement: 请求参数校验
系统 SHALL 在接收请求时校验输入参数；校验失败时拒绝请求并返回统一的错误响应，且不进入业务处理逻辑。

#### Scenario: 合法请求通过校验
- **WHEN** 客户端调用 `POST /api/v1/echo` 并提交 `{"message":"hello"}`
- **THEN** 返回 HTTP 200，`code` 为 `0`，`data.message` 为 `hello`

#### Scenario: 非法请求被拒绝
- **WHEN** 客户端调用 `POST /api/v1/echo` 并提交 `{"message":""}`
- **THEN** 返回 HTTP 400，`code` 为 `40000`，`data` 包含 `message` 字段的校验错误信息

### Requirement: 全局异常处理
系统 SHALL 将所有未处理的异常转换为统一错误响应，错误响应不得包含异常堆栈或内部实现细节。

#### Scenario: 访问不存在的接口
- **WHEN** 客户端请求未注册的路径 `/api/v1/not-exists`
- **THEN** 返回 HTTP 404，`code` 为 `40400`

#### Scenario: 服务内部发生未预期异常
- **WHEN** 处理请求时抛出未预期的异常
- **THEN** 返回 HTTP 500，`code` 为 `50000`，`message` 为通用错误提示且不包含堆栈信息

### Requirement: 接口文档
系统 SHALL 在非生产环境提供 OpenAPI 3 文档端点与 Swagger UI，并包含已注册 API 的描述。

#### Scenario: 开发环境获取 OpenAPI 文档
- **WHEN** 在 `dev` 环境访问 `GET /v3/api-docs`
- **THEN** 返回 HTTP 200 且内容包含 `/api/v1/ping` 接口描述

#### Scenario: 生产环境关闭接口文档
- **WHEN** 在 `prod` 环境访问 `GET /v3/api-docs`
- **THEN** 返回 HTTP 404

### Requirement: 健康检查
系统 SHALL 提供健康检查端点 `GET /actuator/health` 以反映服务运行状态。

#### Scenario: 服务健康时返回 UP
- **WHEN** 服务正常运行并访问 `GET /actuator/health`
- **THEN** 返回 HTTP 200，响应体 `status` 为 `UP`

### Requirement: 运行环境配置
系统 SHALL 支持 `dev`、`test`、`prod` 三套环境配置，默认激活 `dev`，默认服务端口为 `8080`。

#### Scenario: 未指定环境时使用默认配置
- **WHEN** 服务未显式指定激活环境启动
- **THEN** 使用 `dev` 配置并监听端口 `8080`

#### Scenario: 指定生产环境启动
- **WHEN** 服务以 `prod` 环境启动
- **THEN** 加载生产环境配置且不启用开发期接口文档

### Requirement: 构建与版本基线
系统 SHALL 使用随仓库提交的 Maven Wrapper 固定 Maven 3.10.2，并基于 Java 27 与 Spring Boot 4.2.0 完成构建和测试。

#### Scenario: 使用 Wrapper 执行测试通过
- **WHEN** 在 `backend/` 目录执行 `mvnw.cmd test`（或 `./mvnw test`）
- **THEN** 构建成功且全部测试通过

#### Scenario: Maven Wrapper 版本固定
- **WHEN** 检查 `backend/.mvn/wrapper/maven-wrapper.properties` 中的发行版版本
- **THEN** 版本为 `3.10.2`

### Requirement: 后端验证门禁
项目验证脚本 SHALL 在后端存在时执行后端测试，并在测试失败时以非零退出码结束。

#### Scenario: 后端测试失败导致门禁失败
- **WHEN** 执行 `harness/verify.ps1` 且后端测试存在失败用例
- **THEN** 脚本以非零退出码结束并输出失败项

#### Scenario: 后端检查全部通过
- **WHEN** 执行 `harness/verify.ps1` 且 OpenSpec 校验与后端测试均通过
- **THEN** 脚本以退出码 `0` 结束
