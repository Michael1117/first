# Proposal: add-frontend-scaffold

## Why

后端基线已完成（Spring Boot 4.2.0 / Java 27，接口前缀 `/api/v1`），但缺少可运行、可联调的前端工程。需要建立前端开发基线，固化与后端统一响应 `ApiResponse<T>` 的对接方式，为后续页面与业务功能提供起点。

## What Changes

- 新建 `frontend/` 工程：React + TypeScript + Vite + pnpm。
- 配置开发服务器代理：`/api` 转发到后端 `http://localhost:8080`，避免开发期跨域。
- 封装带类型的 API 客户端，解析统一响应 `{code, message, data}`，`code=0` 返回 `data`，否则抛出可读错误。
- 提供联调示例页面：展示 `GET /api/v1/ping` 结果，并提供表单调用 `POST /api/v1/echo`。
- 引入 Vitest + Testing Library 测试基线，保证 `pnpm test` 与 `pnpm build` 通过。
- 扩展 `harness/verify.ps1` 增加前端测试与构建校验，同步更新 `AGENTS.md` 与 `README.md`。

## Capabilities

### New Capabilities
- `frontend-foundation`: 前端工程运行基线，包括开发服务器与代理、统一响应解析、联调示例页面、构建与测试验证方式。

### Modified Capabilities
（无）

## Out of Scope

- 页面路由、状态管理、UI 组件库与完整业务页面。
- 登录认证、用户体系与权限控制。
- 数据持久化与后端接口扩展。
- Docker、CI/CD 与生产部署配置。

## Impact

- 新增 `frontend/` 目录及 pnpm 依赖锁文件。
- 修改 `harness/verify.ps1`、`AGENTS.md`、`README.md`。
- 新增前端依赖：React、Vite、TypeScript、Vitest、Testing Library。
- 不修改后端代码与规格。
