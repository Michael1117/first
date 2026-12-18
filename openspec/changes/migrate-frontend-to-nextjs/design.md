# Design

## Context

参见 proposal.md 的 Why。当前约束：

- `frontend/` 是独立 Git 仓库 `https://github.com/Michael1117/first_frontend.git`，以 git submodule 挂在根仓库；修改需先在子模块内提交并推送，再更新根仓库指针。
- 当前前端为 Vite 8 + React 19 + TypeScript 7 + pnpm，源码在 `frontend/src/`，测试使用 Vitest + Testing Library，`/api` 由 Vite dev proxy 转发到 8080。
- Node 26.13.1、pnpm 12.14.0；npm 上 Next.js 最新稳定版为 `16.5.3`。
- 根仓库 `harness/verify.ps1` 在 `frontend/` 下执行 `pnpm test` 与 `pnpm build`，脚本名称需保持兼容。
- 现有主规格 `frontend-foundation` 已描述 Vite 基线，本次通过 delta 修改。

## Goals / Non-Goals

**Goals:**

- 用 Next.js App Router 替换 Vite 工程，保持现有功能与联调行为。
- 保持 `pnpm test`、`pnpm typecheck`、`pnpm lint`、`pnpm build` 四个脚本可用且通过。
- 保持前后端字段与统一响应解析契约不变。

**Non-Goals:**

- 不新增页面路由、SSR 数据获取、Server Actions、认证等新功能。
- 不引入额外样式/状态管理/UI 库。
- 不改后端与 OpenSpec 其他能力。

## Decisions

### 1. 版本与依赖

- `next@16.5.3`、`react@19.x`、`react-dom@19.x`、TypeScript 7、pnpm。
- 移除 `vite`、`@vitejs/plugin-react`；保留 `vitest`、`jsdom`、Testing Library、`oxlint` 作为开发测试工具。
- 添加 `@vitejs/plugin-react` 不再需要；Vitest 仍使用 jsdom 环境并配置 React JSX 转换（如通过 `vitest.config.ts` / `esbuild` 自动 JSX）。

### 2. 目录结构（App Router）

```text
frontend/
├── next.config.ts            # rewrites: /api/:path* -> http://localhost:8080/api/:path*
├── tsconfig.json             # Next.js 配置（含 @/* 路径别名）
├── next-env.d.ts
├── package.json / pnpm-lock.yaml
└── src/
    ├── app/
    │   ├── layout.tsx        # 根布局、元数据、全局样式
    │   └── page.tsx          # 首页（渲染 HomeClient）
    ├── components/
    │   ├── HomeClient.tsx    # 'use client'，现有 Ping/Echo 逻辑
    │   └── HomeClient.test.tsx
    ├── api/
    │   ├── client.ts         # 读取 process.env.NEXT_PUBLIC_API_BASE_URL ?? ''
    │   ├── client.test.ts
    │   └── backend.ts        # ping / echo
    ├── test/setup.ts
    └── index.css / HomeClient.css
```

- `App.tsx` / `main.tsx` / `index.html` / `vite.config.ts` 在迁移后删除。
- 测试文件随组件迁移，保持行为覆盖不变。

### 3. 开发代理与生产差异

`next.config.ts`：

```ts
const nextConfig = {
  async rewrites() {
    return [{ source: '/api/:path*', destination: 'http://localhost:8080/api/:path*' }]
  },
}
export default nextConfig
```

- 开发期端口默认 `3000`（原 Vite 为 `5173`），文档命令需同步更新。
- 生产环境若前后端不同源，可配置 `NEXT_PUBLIC_API_BASE_URL`；注意该变量在构建期被注入浏览器代码，不能存放密钥。
- 生产部署的 `/api` 转发由 Nginx/网关或同源反向代理负责；rewrites 仅在 Next.js 服务运行时生效。

### 4. API 客户端与测试

- `client.ts` 仅将 `import.meta.env.VITE_API_BASE_URL` 改为 `process.env.NEXT_PUBLIC_API_BASE_URL ?? ''`；其余解析逻辑不变。
- `backend.ts` 不变。
- `client.test.ts` 用 `vi.stubGlobal('fetch', ...)` 保持通过。
- 页面测试改为 `HomeClient.test.tsx`，mock `./api/backend` 或 `../api/backend`（按组件位置），覆盖 Ping 成功/失败、Echo 成功/失败。

### 5. 构建与验证脚本

- `package.json` 脚本：
  - `dev`: `next dev`
  - `build`: `next build`
  - `start`: `next start`
  - `lint`: `oxlint`
  - `test`: `vitest run`
  - `typecheck`: `tsc --noEmit`
- Next.js 的 `next build` 自带类型检查；`build` 不再需要 `tsc -b &&`，`typecheck` 使用 `tsc --noEmit` 以适配 Next 生成的 tsconfig。
- `next.config.ts` 需要 Node 类型与 `next` 类型；保留 `@types/node`。
- 根 `harness/verify.ps1` 无需改动，只需在 `frontend/` 执行 `pnpm test` 与 `pnpm build` 仍成功。

### 6. 提交与同步流程

1. 在 `frontend/` 子模块内完成迁移与测试，提交并推送到 `first_frontend` 的 `main`。
2. 回到根仓库提交子模块指针、`AGENTS.md`/`README.md` 更新以及本 change。
3. 按 `openspec-archive-change` 归档后合并 `frontend-foundation` 主规格。

## Risks / Trade-offs

- [Next.js 16 与 TypeScript 7 / Vitest 5 兼容性] → 先安装官方 `create-next-app` 当前模板或直接按文档配置；若 `next build` 与测试配置冲突，回退到 Next.js 16 兼容的 TypeScript/Vitest 版本组合并在 change 中记录。
- [Next.js 16 开发模式可能使用 Turbopack，`pnpm dev` 行为变化] → 使用默认配置，验收以首页可访问且返回 200 为准。
- [rewrites 仅 Next 运行时生效，静态 `next export` 不可用] → 本次采用 App Router SSR（用户已确认），不启用 `output: 'export'`；生产代理写入 README 说明。
- [环境变量从 `VITE_*` 改为 `NEXT_PUBLIC_*` 造成旧 `.env` 失效] → 当前仓库无 `.env` 文件，迁移时无需数据迁移；在文档中说明新变量名。
- [子模块指针未推送导致根仓库无法拉取] → 严格按先推子模块、再更新根仓库指针的顺序执行。
