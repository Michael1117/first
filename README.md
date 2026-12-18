# my-first-project

基于 **Harness + OpenSpec + Superpowers** 理念初始化的 AI Coding 项目模板。

- **Harness**：`AGENTS.md` 约束规则 + `harness/verify.ps1` 确定性验证门禁，形成「约束 → 执行 → 反馈」闭环。
- **OpenSpec**：规格驱动开发，`openspec/specs/` 记录系统当前行为，`openspec/changes/` 承载每次变更的提案、规格、设计与任务。
- **Superpowers**：15 个工程方法技能（头脑风暴、写计划、TDD、系统化调试、代码评审、收尾分支等）已安装到 `.trae/skills/` 与 `.agents/skills/`。

## 技术栈

- **后端**：Java 27、Spring Boot 4.2.0、Maven Wrapper 3.10.2（固定）、Bean Validation、Actuator、springdoc-openapi 3.3.0（Swagger UI）。
- **前端**：Next.js 16.5.3（App Router）、React 19、TypeScript 7、pnpm、Vitest + Testing Library；开发服务器（3000）通过 `next.config.ts` rewrites 将 `/api` 代理到 `http://localhost:8080`。
- **数据访问**：暂未引入（后续独立变更）。

## 快速开始

```powershell
# 1. 运行验证门禁（OpenSpec 校验 + 后端测试 + 前端测试/构建）
./harness/verify.ps1

# 2. 后端构建与运行（Windows 用 mvnw.cmd，Linux/macOS 用 ./mvnw）
cd backend
.\mvnw.cmd test
.\mvnw.cmd spring-boot:run
# 示例接口：GET http://localhost:8080/api/v1/ping
# 接口文档：http://localhost:8080/swagger-ui/index.html
# 健康检查：http://localhost:8080/actuator/health

# 3. 前端开发（需先启动后端；另开终端）
cd frontend
pnpm install
pnpm dev
# 开发地址：http://localhost:3000（首页展示 ping 结果，并可调用 echo）
pnpm test
pnpm typecheck
pnpm lint
pnpm build
pnpm start

# 4. 开始一个变更
#    在 AI 助手中输入： /openspec-propose "你的想法"
#    或直接描述需求，由 Agent 按 AGENTS.md 工作流执行

# 5. 常用 OpenSpec 命令
openspec list
openspec show <change>
openspec validate --all --strict
```

## 工作流

```text
探索/澄清 → 规格提案(openspec/changes/<change>) → 实施计划
        → TDD 实现 → 验证门禁(harness/verify.ps1) → 归档更新 openspec/specs/
```

详细规则、护栏与技能索引见 [AGENTS.md](./AGENTS.md)。

## 目录结构

```text
.
├── AGENTS.md
├── README.md
├── .gitignore
├── .trae/
│   ├── rules/project_rules.md
│   └── skills/                 # openspec-* + superpowers 技能
├── .agents/skills/             # 跨工具通用技能
├── backend/                    # Spring Boot 4.2.0 后端工程（Java 27）
│   ├── pom.xml
│   ├── mvnw / mvnw.cmd / .mvn/wrapper/
│   └── src/
│       ├── main/java/com/example/backend/
│       ├── main/resources/     # application.yml + dev/test/prod 配置
│       └── test/java/
├── frontend/                   # Next.js App Router 前端工程（pnpm）
│   ├── package.json / pnpm-lock.yaml
│   ├── next.config.ts          # /api rewrites 代理到 8080
│   ├── vitest.config.ts        # Vitest 配置
│   └── src/
│       ├── app/                # layout.tsx、page.tsx、globals.css
│       ├── components/         # HomeClient.tsx 联调示例组件
│       └── api/                # client.ts + backend.ts
├── openspec/
│   ├── config.yaml
│   ├── specs/
│   └── changes/
└── harness/
    └── verify.ps1
```

## 参考与许可

- [OpenSpec](https://github.com/Fission-AI/openspec)（MIT）：规格与 `.trae/skills/openspec-*` 由 `openspec init` 生成，CLI 升级后用 `openspec update` 刷新。
- [Superpowers](https://github.com/obra/superpowers)（MIT）：技能内容拷贝自其 `skills/` 目录，遵循 `using-superpowers` 启动约定。
