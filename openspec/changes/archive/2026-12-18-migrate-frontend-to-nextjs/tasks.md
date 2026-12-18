# Tasks

## 1. Next.js 工程初始化

- [x] 1.1 在 `frontend/` 安装 `next@16.5.3`，移除 `vite`、`@vitejs/plugin-react` 依赖，更新 `package.json` 脚本为 `dev: next dev`、`build: next build`、`start: next start`、`lint: oxlint`、`test: vitest run`、`typecheck: tsc --noEmit`；验证 `pnpm install` 成功。
- [x] 1.2 新增 `next.config.ts`（rewrites `/api/:path*` 到 `http://localhost:8080/api/:path*`）、`tsconfig.json`（Next 配置 + `@/*` 别名）与 `next-env.d.ts`；删除 `vite.config.ts`、`index.html`、`src/main.tsx`；验证 `pnpm typecheck` 在源码迁移前可识别配置（允许因旧 App.tsx 暂时报错，迁移后必须通过）。

## 2. App Router 页面与 API 客户端迁移

- [x] 2.1 新增 `src/app/layout.tsx`（`<html lang="zh-CN">`、`<body>`、全局样式、metadata）与 `src/app/page.tsx`；将原 `src/App.tsx` 迁移为 `src/components/HomeClient.tsx`（文件顶部 `'use client'`，保留 Ping 展示与 Echo 表单逻辑），删除旧 `src/App.tsx`；验证 `pnpm typecheck` 通过。
- [x] 2.2 将 `src/api/client.ts` 的 `import.meta.env.VITE_API_BASE_URL` 替换为 `process.env.NEXT_PUBLIC_API_BASE_URL ?? ''`，保持 `backend.ts` 不变；验证 `src/api/client.test.ts` 全部通过。
- [x] 2.3 将 `src/App.test.tsx` 迁移为 `src/components/HomeClient.test.tsx`（mock 路径同步调整，测试场景保持：Ping 成功/失败、Echo 成功/失败），删除旧测试；配置 Vitest（`vitest.config.ts`，jsdom、setupFiles）并验证 `pnpm test` 全部通过。

## 3. 构建、Lint 与联调验收

- [x] 3.1 运行 `pnpm lint` 与 `pnpm build`，确认 `next build` 成功产出 `.next/` 且无类型错误；修复迁移引入的问题。
- [x] 3.2 启动后端（8080）与 `pnpm dev`（3000），访问 `http://localhost:3000/` 验证首页显示 `pong`、提交 `hello` 后显示 `hello`，并验证 `http://localhost:3000/api/v1/ping` 经 rewrites 返回后端 JSON。

## 4. 文档、子模块与门禁收尾

- [x] 4.1 更新根仓库 `AGENTS.md`（技术栈、目录地图、常用命令：Next.js、端口 3000、环境变量 `NEXT_PUBLIC_API_BASE_URL`）与 `README.md`（前端开发/测试/构建命令与代理说明）；核对 `harness/verify.ps1` 无需改动。
- [x] 4.2 在 `frontend/` 子模块内提交并推送到 `https://github.com/Michael1117/first_frontend.git` 的 `main`，再回根仓库更新子模块指针；验证 `git submodule status` 指向新提交且远端 `main` 一致。
- [x] 4.3 运行 `openspec validate --all --strict` 与 `./harness/verify.ps1`，确认全部 PASS 且退出码为 0。

## Workflow follow-up

- 评审通过后执行 `/openspec-archive-change` 归档本变更，将 `frontend-foundation` 规格更新合并进 `openspec/specs/`。
