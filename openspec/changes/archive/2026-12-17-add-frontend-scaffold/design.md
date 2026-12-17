# Design

## Context

参见 proposal.md 的 Why。当前约束：

- 后端已提供 `GET /api/v1/ping`（返回 `data: "pong"`）与 `POST /api/v1/echo`（请求/响应 JSON 均含 `message` 字段），响应统一为 `{code, message, data}`。
- 默认后端端口 `8080`；开发期由前端开发服务器代理 `/api`，生产/测试环境可通过 `VITE_API_BASE_URL` 覆盖。
- 本机 Node 26.13.1、pnpm 12.14.0。
- 文档与规格使用 zh-CN；结构标题与 SHALL/MUST 保留英文。

## Goals / Non-Goals

**Goals:**

- 交付可启动、可测试、可构建、可联调的前端基线。
- 固化 API 客户端解析 `ApiResponse<T>` 的行为与联调示例页面。
- 让 `harness/verify.ps1` 覆盖前端测试与构建。

**Non-Goals:**

- 不引入路由、全局状态管理、UI 组件库与业务模块。
- 不修改后端代码与接口契约。
- 不配置生产环境部署与认证。

## Decisions

### 1. 工程形态

使用 Vite 官方 `react-ts` 模板初始化到 `frontend/`，包管理器为 pnpm，提交 `pnpm-lock.yaml`。

```text
frontend/
├── package.json
├── pnpm-lock.yaml
├── vite.config.ts          # 插件、dev 代理、vitest 配置
├── tsconfig*.json
├── index.html
└── src/
    ├── main.tsx
    ├── App.tsx             # 联调示例页面
    ├── api/
    │   ├── client.ts       # 请求封装与 ApiResponse 解析
    │   └── backend.ts      # ping / echo 接口函数
    ├── test/
    │   └── setup.ts
    └── *.test.ts(x)
```

### 2. 接口代理

在 `vite.config.ts` 中配置：

```ts
server: {
  proxy: {
    '/api': 'http://localhost:8080',
  },
}
```

API 客户端默认使用相对路径 `/api`（可由 `VITE_API_BASE_URL` 覆盖），因此开发期走代理，测试或独立部署时可直接指定后端地址。

### 3. API 客户端

`request<T>(path, init?)` 使用原生 `fetch`：

- 发送 `Content-Type: application/json`（有请求体时），读取 JSON 为 `ApiResponse<T>`。
- `code === 0` 返回 `data`；否则抛出 `Error(message ?? '请求失败')`。
- 非 2xx 响应同样解析 JSON 的 `message` 抛出错误；网络异常原样抛出。
- 提供 `ping()` 与 `echo(message)` 两个类型化函数。

选择原生 `fetch` 而非 axios：当前只有两个接口，无拦截器、重试等需求，避免额外依赖。

### 4. 联调示例页面

`App.tsx` 不引入额外状态管理库，使用 React 内置 `useState`/`useEffect`：

- 挂载时调用 `ping()`，展示加载中 / `pong` / 错误信息。
- 提供输入框与按钮，提交时调用 `echo(message)`；成功展示返回的 `message`，校验失败或网络错误展示错误信息。

### 5. 测试策略

- 使用 Vitest + jsdom + `@testing-library/react` 与 `@testing-library/user-event`。
- API 客户端测试通过 `vi.stubGlobal('fetch', ...)` 验证成功解析、业务错误、非 2xx 错误。
- 页面测试验证：ping 成功展示 `pong`、echo 提交展示返回值、错误场景展示错误信息。
- 遵循 TDD：先编写失败测试，再实现客户端与页面使其通过。

### 6. 验证门禁与文档

- 扩展 `harness/verify.ps1`：检测到 `frontend/package.json` 时，在 `frontend/` 下执行 `pnpm test` 与 `pnpm build`，失败计入退出码。
- 同步更新 `AGENTS.md` 技术栈、目录地图与常用命令，以及 `README.md`。

## Risks / Trade-offs

- [首次 `pnpm install` 与构建需要联网下载依赖] → 提交 `pnpm-lock.yaml` 固定版本；失败时保留日志再重试。
- [vite.config.ts 同时承载 Vitest 配置需引入 vitest 类型] → 使用 `/// <reference types="vitest/config" />` 或从 `vitest/config` 导入 `defineConfig`。
- [默认模板含演示样式与资源，可能显得杂乱] → 精简为示例页面所需的最小样式，不保留无关素材。
- [前后端同时启动才能手工联调] → 自动化验收用测试 + 构建 + 门禁；手工联调命令写入 README。

## Migration Plan

全新目录，无数据迁移。回滚方式：删除 `frontend/`，并还原 `harness/verify.ps1`、`AGENTS.md`、`README.md` 中本次追加的内容。
