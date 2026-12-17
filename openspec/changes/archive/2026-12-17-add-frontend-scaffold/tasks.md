# Tasks

## 1. 前端工程脚手架

- [x] 1.1 在 `frontend/` 使用 Vite `react-ts` 模板初始化工程并执行 `pnpm install`；验证 `pnpm build` 成功产出 `dist/`。
- [x] 1.2 在 `vite.config.ts` 配置 `/api` 代理到 `http://localhost:8080`，并添加 `test`（`vitest run`）与 `typecheck`（`tsc -b`）脚本；验证 `pnpm typecheck` 与 `pnpm test` 可正常执行（暂无测试时使用 `passWithNoTests` 或先不运行 test）。

## 2. API 客户端（TDD）

- [x] 2.1 编写 `src/api/client.test.ts` 失败测试：成功响应 `code=0` 返回 `data`；业务错误 `code!=0` 抛出 `message`；HTTP 非 2xx 抛出响应 `message`；验证运行 `pnpm test` 时测试先失败（红）。
- [x] 2.2 实现 `src/api/client.ts` 与 `src/api/backend.ts`（`request`、`ping`、`echo`），使 2.1 测试通过；验证 `pnpm test` 转绿。

## 3. 联调示例页面（TDD）

- [x] 3.1 编写 `src/App.test.tsx` 失败测试：首页加载调用 `GET /api/v1/ping` 并显示 `pong`；输入 `hello` 提交后调用 `POST /api/v1/echo` 并显示 `hello`；接口失败时显示错误信息；验证测试先失败（红）。
- [x] 3.2 实现 `src/App.tsx` 与 `src/main.tsx` 的最小页面，删除模板冗余内容，使 3.1 测试通过；验证 `pnpm test` 与 `pnpm build` 均成功。

## 4. 验证门禁、文档同步与集成验收

- [x] 4.1 扩展 `harness/verify.ps1`：检测到 `frontend/package.json` 时执行 `pnpm test` 与 `pnpm build`，失败计入退出码；验证构造失败用例时退出码非 0（验证后还原），正常时退出码为 0。
- [x] 4.2 同步更新 `AGENTS.md`（技术栈、目录地图与常用命令）和 `README.md`（前端初始化、开发、测试、构建命令与代理说明）；验证照文档执行 `pnpm test`、`pnpm build` 与 `./harness/verify.ps1` 均成功。
- [x] 4.3 集成验收：启动后端与前端开发服务器，访问 `http://localhost:5173`，确认首页显示 `pong`、提交 `hello` 后显示 `hello`，并确认根目录 `./harness/verify.ps1` 退出码为 0。

## Workflow follow-up

- 评审通过后执行 `/openspec-archive-change` 归档本变更，将 `frontend-foundation` 规格合并进 `openspec/specs/`。
