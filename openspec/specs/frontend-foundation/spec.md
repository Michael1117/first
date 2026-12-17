# frontend-foundation Specification

## Purpose

定义前端应用的运行与联调基线：独立的 Vite 开发服务器与 `/api` 代理、对后端统一响应格式的类型化解析、可验证的前后端联调示例页面，以及可复现的构建与测试方式。

## Requirements

### Requirement: 开发服务器与接口代理
前端 SHALL 使用 Vite 开发服务器运行，并将所有 `/api` 开头的请求代理到后端 `http://localhost:8080`，开发期不需要额外跨域配置。

#### Scenario: 开发服务器启动
- **WHEN** 在 `frontend/` 目录执行 `pnpm dev`
- **THEN** Vite 开发服务器启动并输出本地访问地址

#### Scenario: 接口请求被代理到后端
- **WHEN** 浏览器向开发服务器请求 `/api/v1/ping` 且后端正在 `http://localhost:8080` 运行
- **THEN** 请求被转发到后端并返回 `ApiResponse` 结构的 JSON

### Requirement: 统一响应解析
前端 API 客户端 SHALL 解析后端统一响应 `{code, message, data}`：当 `code` 为 `0` 时返回 `data`，否则以响应中的 `message` 作为错误信息抛出错误。

#### Scenario: 成功响应返回 data
- **WHEN** 调用接口收到 HTTP 200 且响应体为 `{"code":0,"message":"success","data":"pong"}`
- **THEN** 客户端解析得到 `"pong"`

#### Scenario: 业务错误抛出 message
- **WHEN** 调用接口收到响应体 `{"code":40000,"message":"参数校验失败","data":[...]}`
- **THEN** 客户端抛出错误且错误信息为 `参数校验失败`

### Requirement: 前后端联调示例页面
前端首页 SHALL 在加载时调用 `GET /api/v1/ping` 展示结果，并提供输入框与提交按钮调用 `POST /api/v1/echo` 展示返回消息或错误信息。

#### Scenario: 页面展示 ping 结果
- **WHEN** 首页加载且 `GET /api/v1/ping` 成功返回 `pong`
- **THEN** 页面显示 `pong`

#### Scenario: 页面展示 echo 结果
- **WHEN** 用户在输入框输入 `hello` 并提交
- **THEN** 页面调用 `POST /api/v1/echo` 并显示返回的 `hello`

#### Scenario: 请求失败时展示错误信息
- **WHEN** 接口请求失败或返回非 `0` 的业务错误码
- **THEN** 页面显示对应的错误信息且不崩溃

### Requirement: 前端构建与测试
前端 SHALL 支持 `pnpm test` 运行自动化测试、`pnpm build` 完成类型检查与生产构建，且两者默认都通过。

#### Scenario: 测试通过
- **WHEN** 在 `frontend/` 目录执行 `pnpm test`
- **THEN** Vitest 运行全部测试且通过，退出码为 `0`

#### Scenario: 生产构建成功
- **WHEN** 在 `frontend/` 目录执行 `pnpm build`
- **THEN** 类型检查通过并生成 `dist/` 目录，退出码为 `0`

### Requirement: 前端验证门禁
项目验证脚本 SHALL 在检测到 `frontend/package.json` 时执行前端测试与构建，并在任一失败时以非零退出码结束。

#### Scenario: 前端检查全部通过
- **WHEN** 执行 `harness/verify.ps1` 且 OpenSpec 校验、后端测试与前端测试构建均通过
- **THEN** 脚本以退出码 `0` 结束

#### Scenario: 前端测试失败导致门禁失败
- **WHEN** 执行 `harness/verify.ps1` 且前端测试存在失败用例
- **THEN** 脚本以非零退出码结束并输出失败项
