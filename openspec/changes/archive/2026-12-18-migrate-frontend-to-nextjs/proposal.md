# Proposal

## Why

前端当前基于 Vite SPA，仅支持客户端渲染，缺少 SSR、文件路由与服务端数据获取能力。为后续业务页面与部署形态考虑，需要将前端框架切换为 Next.js App Router，同时保留现有的 `/api` 代理联调方式、统一响应解析与测试基线。

## What Changes

- 将 `frontend/`（`first_frontend` 子模块）从 Vite 迁移到 Next.js 16.5.3 App Router + React 19 + TypeScript 7 + pnpm。
- 新增 `next.config.ts`（rewrites 将 `/api/:path*` 代理到 `http://localhost:8080`），移除 Vite 专属配置与依赖。
- 迁移现有示例页面到 `app/` 目录（`app/layout.tsx`、`app/page.tsx`、客户端组件 `components/HomeClient.tsx`），保留 Ping 展示与 Echo 表单行为。
- 将 API 客户端的 `import.meta.env.VITE_API_BASE_URL` 改为 `process.env.NEXT_PUBLIC_API_BASE_URL`。
- 保留 Vitest + Testing Library 测试，并更新 Next.js 所需配置（jsdom、路径别名）。
- 同步 `AGENTS.md`、`README.md` 技术栈与命令说明；更新根仓库子模块指针。

## Capabilities

### New Capabilities

（无）

### Modified Capabilities

- `frontend-foundation`: 将运行时与构建基线从 Vite 改为 Next.js App Router，并调整开发服务器端口、构建产物与运行时环境变量约定。

## Out of Scope

- 新增业务页面、路由规划、数据库/认证/SSR 数据获取逻辑。
- 新增 UI 组件库、样式方案或状态管理库。
- 修改后端接口或 `backend-foundation` 规格。
- 生产部署配置（Docker、Nginx、Vercel 等）。
- 改动进行中的 `add-todo-module` 变更内容。

## Impact

- `frontend/` 子模块：依赖、配置、源码目录结构调整；旧 Vite 文件删除。
- 根仓库：`AGENTS.md`、`README.md` 技术栈与目录/命令段落更新；`frontend` 子模块指针更新。
- 验证：`frontend` 的 `pnpm test`、`pnpm typecheck`、`pnpm lint`、`pnpm build` 与根 `harness/verify.ps1` 需全部通过。
