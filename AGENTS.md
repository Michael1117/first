# AGENTS.md — AIWorkSpace Harness 入口

本文件是 AIWorkSpace 中所有 AI Coding Agent 的唯一规范入口（Harness 的约束层）。

AIWorkSpace 采用「工作区仓库 + 独立子仓库」结构：根仓库管理 Harness、OpenSpec 与技能，`frontend/`、`backend/` 以 git submodule 引入，各自独立维护代码、版本与提交历史。

- **Harness（驾驭工程）**：为 Agent 提供确定性的运行环境、约束规则与反馈闭环。
- **OpenSpec（规格驱动）**：先对齐「做什么」再写代码；`openspec/specs/` 是系统行为的唯一事实来源。
- **Superpowers（技能化方法）**：用经过验证的技能驱动头脑风暴、计划、TDD、调试、评审与收尾。

优先级：**用户指令 > 本文件 > 技能 > Agent 默认习惯**。

## 1. 会话启动（强制）

1. 会话开始、任何任务之前，先读取并遵循 `.trae/skills/using-superpowers/SKILL.md`。
2. 只要有 ≥ 1% 的可能与当前任务相关，先用 Skill 工具加载对应技能再行动，并声明「Using <skill> to <purpose>」。
3. 命名约定：`superpowers:<name>` 指 `.trae/skills/<name>/SKILL.md`；`/openspec-*` 指 `.trae/skills/openspec-*/SKILL.md`。

## 2. 标准工作流

| 阶段 | 使用技能 | 产物 / 完成标志 |
|---|---|---|
| 1. 探索与澄清 | `openspec-explore`、`superpowers:brainstorming` | 目标、范围、约束与方案经用户确认 |
| 2. 规格提案 | `/openspec-propose <change>` | `openspec/changes/<change>/` 下的 proposal、specs、design、tasks |
| 3. 实施计划 | `superpowers:writing-plans` | 任务拆解到可验证的具体步骤 |
| 4. 实现 | `/openspec-apply-change` + `superpowers:test-driven-development` | 代码、测试完成，tasks.md 逐项勾选 |
| 5. 验证 | `harness/verify.ps1` + `superpowers:verification-before-completion` + `/openspec-verify-change` | 所有门禁通过，有可复现的证据 |
| 6. 归档 | `/openspec-archive-change` + `superpowers:finishing-a-development-branch` | change 归档，主规格已更新 |

只有错别字、单行配置等显然平凡的改动可以跳过 change 流程，但仍必须执行验证。

## 3. 硬性护栏

- **规格先行**：行为变更必须先有 change；禁止直接编辑 `openspec/specs/`，只能通过 `/openspec-archive-change` 合并。
- **测试先行（TDD）**：先写失败测试并观察到失败，再写最小实现使其通过；无法测试的行为变更须在 tasks.md 说明原因。
- **证据优先**：未运行 `harness/verify.ps1` 并观察到通过结果，不得宣称任务完成或缺陷已修复。
- **最小改动**：YAGNI + DRY；不做与任务无关的重构、格式化或删除。
- **不确定就问**：不猜测需求、API 或外部行为，不编造命令输出与执行结果。
- **系统化调试**：可复现缺陷先走 `superpowers:systematic-debugging` 定位根因，禁止盲改。
- **安全**：不提交密钥、凭证或个人数据；不执行破坏性命令（除非用户明确要求）。
- **Git**：仅在用户明确要求时 commit / push / amend；不绕过 hooks，不向 main/master 强推。
- **状态同步**：每完成一项任务，立即更新对应的 `openspec/changes/<change>/tasks.md`。

## 4. 技能索引

| 场景 | 技能 |
|---|---|
| 想法模糊、需求不清 | `openspec-explore`、`superpowers:brainstorming` |
| 明确的变更计划 | `/openspec-propose` |
| 实现某个 change | `/openspec-apply-change`、`superpowers:test-driven-development`、`superpowers:executing-plans` 或 `superpowers:subagent-driven-development` |
| 缺陷排查 | `superpowers:systematic-debugging`、`superpowers:verification-before-completion` |
| 代码评审 | `superpowers:requesting-code-review`、`superpowers:receiving-code-review` |
| 并行任务 / 独立分支 | `superpowers:dispatching-parallel-agents`、`superpowers:using-git-worktrees` |
| 完成并收尾分支 | `superpowers:finishing-a-development-branch` |
| 新建或修改技能 | `superpowers:writing-skills` |
| 同步 / 修订 / 归档 change | `/openspec-sync-specs`、`/openspec-update-change`、`/openspec-archive-change` |

## 5. 技术栈

| 层 | 选型 | 版本 / 说明 |
|---|---|---|
| 后端语言 | Java | 27（本机 JDK 27.0.1.1） |
| 后端框架 | Spring Boot | 4.2.0（Web MVC / Validation / Actuator） |
| 构建工具 | Maven Wrapper | 3.10.2（固定于 `backend/.mvn/wrapper/maven-wrapper.properties`） |
| 接口文档 | springdoc-openapi | 3.3.0（dev/test 开启，prod 关闭） |
| 测试 | JUnit 6 + MockMvc | `spring-boot-starter-test`、`spring-boot-starter-webmvc-test` |
| 前端 | Next.js App Router + React + TypeScript | Next.js 16.5.3、React 19、TypeScript 7、pnpm（默认端口 3000，`next.config.ts` rewrites `/api` 到 8080） |
| 前端测试 | Vitest + Testing Library | jsdom 环境，`pnpm test` |
| 前端环境变量 | `NEXT_PUBLIC_API_BASE_URL` | 可选，默认空串（相对路径 `/api`）；生产不同源部署时配置 |
| 数据访问 | 未接入 | 暂不接数据库，后续单独变更 |

## 6. AIWorkSpace 目录地图

```
AIWorkSpace（根仓库）
├── AGENTS.md                  # 本文件：Agent 规范入口
├── README.md                  # 项目说明
├── .gitignore
├── .gitmodules                # git submodule 配置（backend / frontend）
├── .trae/
│   ├── rules/project_rules.md # Trae CN 规则入口（指向本文件）
│   └── skills/                # Trae CN 技能：openspec-* + superpowers 技能
├── .agents/skills/            # 跨工具通用技能（与 .trae/skills 保持一致）
├── backend/                   # [submodule] first_backend 仓库：Spring Boot 4.2.0 后端工程（Java 27）
│   ├── pom.xml
│   ├── mvnw / mvnw.cmd / .mvn/wrapper/
│   └── src/
│       ├── main/java/com/example/backend/
│       │   ├── common/         # 统一响应 ApiResponse、错误码、全局异常处理
│       │   ├── controller/     # 示例接口 ping / echo
│       │   ├── service/        # 业务示例 EchoService
│       │   └── dto/            # 请求/响应 record + 参数校验
│       ├── main/resources/     # application.yml 与 dev/test/prod 配置
│       └── test/java/          # MockMvc 与异常处理测试
├── frontend/                  # [submodule] first_frontend 仓库：Next.js App Router 前端工程（pnpm）
│   ├── package.json / pnpm-lock.yaml
│   ├── next.config.ts         # /api rewrites 代理到 8080、agentRules
│   ├── vitest.config.ts       # Vitest 配置（jsdom、@ 别名）
│   └── src/
│       ├── app/               # App Router：layout.tsx、page.tsx、globals.css
│       ├── components/        # HomeClient.tsx 联调示例组件与测试
│       ├── api/               # client.ts（ApiResponse 解析）与 backend.ts（ping / echo）
│       ├── test/setup.ts
│       └── *.test.ts(x)       # API 客户端与页面测试
├── openspec/
│   ├── config.yaml            # schema、语言、项目上下文与规则
│   ├── specs/                 # 当前系统行为规格（只能经归档更新）
│   └── changes/               # 进行中的变更；archive/ 为已归档变更
└── harness/
    └── verify.ps1             # 确定性验证门禁（OpenSpec + 后端测试 + 前端测试/构建）
```

## 7. 子模块（frontend / backend）说明

根仓库不保存 `backend/`、`frontend/` 的源码，只保存 `gitlink` 提交指针与 `.gitmodules` 配置；两个目录是独立的 Git 仓库（`main` 分支）：

| 子模块目录 | 仓库地址 | 技术栈 | 职责 |
|---|---|---|---|
| `backend/` | `https://github.com/Michael1117/first_backend.git` | Java 27、Spring Boot 4.2.0、Maven Wrapper 3.10.2 | 后端 REST API（`/api/v1`）、统一响应与全局异常处理、参数校验、接口文档、健康检查与后端测试 |
| `frontend/` | `https://github.com/Michael1117/first_frontend.git` | Next.js 16.5.3（App Router）、React 19、TypeScript 7、pnpm | 前端页面与 API 客户端（统一解析 `ApiResponse`），开发服务器（3000）通过 rewrites 代理 `/api` 到 `http://localhost:8080`，含 Vitest 测试 |

子模块约定：

- 首次克隆根仓库后执行 `git submodule update --init --recursive`（或 `git clone --recurse-submodules <workspace-url>`）拉取两个子模块。
- 修改 `backend/` 或 `frontend/` 时，先在子模块内提交并推送到各自远程仓库，再回到根仓库提交更新后的子模块指针；不要把子模块源码直接提交到根仓库。
- 更新子模块到远端最新：`git submodule update --remote --merge`。
- 根仓库的 `harness/verify.ps1` 会进入两个子模块目录执行后端测试与前端测试/构建；子模块内部的结构与命令也可见各自仓库说明。

## 8. 常用命令

```powershell
openspec list                        # 查看进行中的变更
openspec show <change>               # 查看变更详情
openspec validate --all --strict     # 校验 OpenSpec 结构
./harness/verify.ps1                 # 运行统一验证门禁
openspec config profile              # 启用更多 OpenSpec 工作流

# 子模块
git submodule update --init --recursive   # 首次拉取子模块
git submodule update --remote --merge     # 更新子模块到远端最新
git submodule status                      # 查看子模块指针状态

# 后端（backend 子模块；Windows 用 mvnw.cmd，Linux/macOS 用 ./mvnw）
cd backend
.\mvnw.cmd test                      # 运行后端测试
.\mvnw.cmd spring-boot:run           # 启动后端（默认 dev，端口 8080）
# 示例接口：GET /api/v1/ping、POST /api/v1/echo、GET /actuator/health、GET /v3/api-docs

# 前端（frontend 子模块；Next.js，端口 3000，rewrites 代理 /api 到 http://localhost:8080）
cd frontend
pnpm install                         # 安装依赖
pnpm dev                             # 启动 Next.js 开发服务器（默认 http://localhost:3000）
pnpm test                            # 运行 Vitest 测试
pnpm typecheck                       # TypeScript 类型检查
pnpm lint                            # oxlint
pnpm build                           # next build（生成 .next/）
pnpm start                           # 启动生产构建服务
```

## 9. 上下文卫生

- 开始实现前清理无关上下文，只保留当前 change 的 proposal、specs、design、tasks。
- 一次只推进一个 change；跨变更的需求先拆分再提案。
- 涉及子模块的变更：先在 `backend/` 或 `frontend/` 内提交并推送，再更新根仓库的子模块指针。
- 数据访问层等技术栈引入时，同步更新本文件第 5 节、`README.md` 与 `openspec/config.yaml` 中的项目上下文。
