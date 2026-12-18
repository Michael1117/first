# frontend-foundation Specification

## Purpose

定义前端应用的运行与联调基线：基于 Next.js App Router 的开发服务器与 `/api` 代理、对后端统一响应格式的类型化解析、可验证的前后端联调示例页面，以及可复现的构建与测试方式。

## Requirements

### Requirement: 开发服务器与接口代理
前端 SHALL 使用 Next.js 开发服务器运行（默认端口 `3000`），并通过 `next.config.ts` 的 rewrites 将所有 `/api/:path*` 请求代理到后端 `http://localhost:8080`，开发期不需要额外跨域配置。

#### Scenario: 开发服务器启动
- **WHEN** 在 `frontend/` 目录执行 `pnpm dev`
- **THEN** Next.js 开发服务器启动并输出本地访问地址（`http://localhost:3000`）

#### Scenario: 接口请求被代理到后端
- **WHEN** 浏览器向开发服务器请求 `/api/v1/ping` 且后端正在 `http://localhost:8080` 运行
- **THEN** 请求被 Next.js rewrites 转发到后端并返回 `ApiResponse` 结构的 JSON

### Requirement: 统一响应解析
前端 API 客户端 SHALL 解析后端统一响应 `{code, message, data}`：当 `code` 为 `0` 时返回 `data`，否则以响应中的 `message` 作为错误信息抛出错误；API 基地址 SHALL 从 `process.env.NEXT_PUBLIC_API_BASE_URL` 读取，未配置时使用相对路径 `/api`。

#### Scenario: 成功响应返回 data
- **WHEN** 调用接口收到 HTTP 200 且响应体为 `{"code":0,"message":"success","data":"pong"}`
- **THEN** 客户端解析得到 `"pong"`

#### Scenario: 业务错误抛出 message
- **WHEN** 调用接口收到响应体 `{"code":40000,"message":"参数校验失败","data":[...]}`
- **THEN** 客户端抛出错误且错误信息为 `参数校验失败`

### Requirement: 前后端联调示例页面
前端首页（App Router 的 `app/page.tsx`）SHALL 通过客户端组件在加载时调用 `GET /api/v1/ping` 展示结果，并提供输入框与提交按钮调用 `POST /api/v1/echo` 展示返回消息或错误信息。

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
前端 SHALL 支持 `pnpm test` 运行 Vitest 自动化测试、`pnpm build` 执行 `next build` 完成类型检查与生产构建，且两者默认都通过；工程 SHALL 使用 App Router 目录结构（`src/app/layout.tsx`、`src/app/page.tsx`）并移除 Vite 专属配置。

#### Scenario: 测试通过
- **WHEN** 在 `frontend/` 目录执行 `pnpm test`
- **THEN** Vitest 运行全部测试且通过，退出码为 `0`

#### Scenario: 生产构建成功
- **WHEN** 在 `frontend/` 目录执行 `pnpm build`
- **THEN** TypeScript 类型检查与 `next build` 通过并生成 `.next/` 产物，退出码为 `0`

#### Scenario: 不再依赖 Vite
- **WHEN** 检查 `frontend/package.json` 与 `frontend/` 根目录
- **THEN** 不包含 `vite`、`@vitejs/plugin-react` 依赖及 `vite.config.ts` 文件
- **AND** 存在 `next.config.ts` 与 `src/app/layout.tsx`、`src/app/page.tsx`

### Requirement: 前端验证门禁
项目验证脚本 SHALL 在检测到 `frontend/package.json` 时执行前端测试与构建，并在任一失败时以非零退出码结束。

#### Scenario: 前端检查全部通过
- **WHEN** 执行 `harness/verify.ps1` 且 OpenSpec 校验、后端测试与前端测试构建均通过
- **THEN** 脚本以退出码 `0` 结束

#### Scenario: 前端测试失败导致门禁失败
- **WHEN** 执行 `harness/verify.ps1` 且前端测试存在失败用例
- **THEN** 脚本以非零退出码结束并输出失败项

### Requirement: Next.js App Router 工程结构
前端 SHALL 以 Next.js App Router 组织：根布局 `src/app/layout.tsx` 定义 `<html>`、`<body>` 与全局样式，首页 `src/app/page.tsx` 渲染客户端联调组件；客户端组件文件顶部 SHALL 声明 `'use client'`。

#### Scenario: 首页按 App Router 渲染
- **WHEN** 启动 `pnpm dev` 并访问 `http://localhost:3000/`
- **THEN** 返回包含首页内容的 HTML，首屏由根布局包裹
- **AND** 客户端组件完成挂载后调用 `GET /api/v1/ping` 并展示结果
