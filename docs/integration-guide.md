# AI 治理框架 — 集成指南

本文档指导如何将 AI 协作治理框架集成到已有的工程项目中。

---

## 目录

- [前置条件](#前置条件)
- [自动集成（CLI 方式）](#自动集成cli-方式)
- [手动集成（逐步骤）](#手动集成逐步骤)
- [定制要点](#定制要点)
- [CI 集成](#ci-集成)
- [团队推广](#团队推广)
- [常见问题](#常见问题)

---

## 前置条件

- **Node.js 20+** — CLI 工具和 sync 脚本依赖 Node.js（纯 `fs`/`path`，无外部包）
- **Git 仓库** — 目标项目应已初始化 Git
- **至少一个 AI 工具** — Cursor、Claude Code 或 GitHub Copilot

---

## 自动集成（CLI 方式）

### 步骤 1：运行初始化向导

```bash
# 方式 A：从治理仓库运行，注入到目标项目
node /path/to/ai-collab-governance/.ai/tooling/init.js --target /path/to/my-project

# 方式 B：使用 npx（如已发布到 npm）
npx ai-collab-governance init --target /path/to/my-project
```

### 步骤 2：回答交互式问题

向导会依次询问：

| 步骤 | 问题 | 说明 |
|------|------|------|
| 1 | 项目名称 | 用于填充模板标题 |
| 2 | 一句话描述 | 项目的简短描述 |
| 3 | 技术栈预设 | React+Node / Vue+Python / 通用 |
| 4 | 仓库主要目录 | 逗号分隔，如 `src/frontend, src/backend` |
| 5 | AI 工具 | 多选：Cursor / Claude Code / Copilot |
| 6 | 当前项目阶段 | 如 "v2.0 开发中" |
| 7 | 是否包含 CI 配置 | GitHub Actions 工作流 |

### 步骤 3：编辑生成的文件

向导生成的是**骨架文件**，含 `{{占位符}}` 标记的待填写内容。重点编辑：

1. `.ai/MAP.md` — 填写核心不变量和导航索引
2. `.ai/CONTEXT.md` — 填写团队分工、当前阶段
3. `.ai/guardrails/dependency-graph.md` — 填写实际的依赖方向图
4. `.ai/guardrails/tech-constraints.md` — 填写禁止引入的技术
5. `.ai/catalog/*.md` — 列出项目中的可复用组件、hooks、工具函数

### 步骤 4：重新生成并提交

```bash
# 编辑完成后重新生成 AI 工具配置
node .ai/tooling/sync.js

# 校验一致性
node .ai/tooling/check-sync.js

# 提交到版本控制
git add .ai/ .cursorrules CLAUDE.md .cursor/rules/ .vscode/settings.json
git commit -m "feat: 引入 AI 协作治理框架"
```

---

## 手动集成（逐步骤）

适合需要深度定制的团队，或项目结构特殊无法使用预设的情况。

### 步骤 1：创建目录结构

```bash
mkdir -p .ai/rules .ai/guardrails .ai/catalog .ai/adr .ai/tooling
```

### 步骤 2：复制核心工具

将以下文件从治理仓库复制到目标项目：

```
ai-collab-governance/.ai/tooling/sync.js     → 目标项目/.ai/tooling/sync.js
ai-collab-governance/.ai/tooling/check-sync.js → 目标项目/.ai/tooling/check-sync.js
```

### 步骤 3：编写知识库文件

参考治理仓库的 `templates/` 目录，创建以下文件：

| 文件 | 优先级 | 说明 |
|------|--------|------|
| `.ai/MAP.md` | P0 | 项目地图，AI 首先读取 |
| `.ai/CONTEXT.md` | P0 | 项目总纲（背景、团队、阶段） |
| `.ai/CONVENTIONS.md` | P0 | 编码规范 |
| `.ai/rules/global.md` | P0 | 全局规则 |
| `.ai/rules/frontend.md` | P1 | 前端规则 |
| `.ai/rules/backend.md` | P1 | 后端规则 |
| `.ai/guardrails/dependency-graph.md` | P1 | 依赖方向约束 |
| `.ai/guardrails/tech-constraints.md` | P1 | 技术栈约束 |
| `.ai/catalog/components.md` | P2 | 组件清单 |
| `.ai/catalog/hooks.md` | P2 | Hooks 清单 |
| `.ai/catalog/utils.md` | P2 | 工具函数清单 |
| `.ai/GLOSSARY.md` | P2 | 业务术语表 |

### 步骤 4：创建 sync 配置

创建 `.ai/sync.config.js`，按实际目录结构配置 glob 模式：

```javascript
module.exports = {
  scopedRules: [
    {
      name: 'frontend.mdc',
      description: 'Frontend rules',
      globs: 'src/frontend/**',     // ← 修改为实际前端目录
      sourceKeys: ['rulesFrontend'],
    },
    {
      name: 'backend.mdc',
      description: 'Backend rules',
      globs: 'src/backend/**',      // ← 修改为实际后端目录
      sourceKeys: ['rulesBackend'],
    },
    {
      name: 'testing.mdc',
      description: 'Testing conventions',
      globs: '**/*.test.*, **/__tests__/**',
      compose: 'testing',
    },
  ],
  outputs: {
    cursorrules: true,         // Cursor 用户启用
    cursorScopedRules: true,   // Cursor 用户启用
    claudeMd: true,            // Claude Code 用户启用
    copilot: false,            // Copilot 用户启用
  },
};
```

### 步骤 5：运行 sync 并提交

```bash
node .ai/tooling/sync.js
node .ai/tooling/check-sync.js
git add -A && git commit -m "feat: 引入 AI 协作治理框架"
```

---

## 定制要点

### 1. `.ai/MAP.md` — 最关键的文件

MAP.md 是 AI 在 Cursor 中**始终加载**的唯一文件。它应该：

- 控制在 **100 行以内**
- 包含 5 条核心不变量（铁律）
- 包含导航索引（告诉 AI 去哪找详细规则）
- **不要**包含具体的代码示例（那些放在 catalog/ 中）

### 2. `.ai/sync.config.js` — glob 模式

根据项目实际目录结构调整 glob 模式。常见映射：

| 项目结构 | 前端 glob | 后端 glob |
|----------|-----------|-----------|
| monorepo (`apps/`) | `apps/web/**` | `apps/api/**` |
| monorepo (`packages/`) | `packages/frontend/**` | `packages/backend/**` |
| 单仓 (`src/`) | `src/frontend/**` 或 `src/client/**` | `src/backend/**` 或 `src/server/**` |
| 纯后端 | *不配置* | `src/**` |

### 3. 选择性启用输出

通过 `outputs` 配置控制生成哪些文件：

- 只用 Cursor → `{ cursorrules: true, cursorScopedRules: true, claudeMd: false, copilot: false }`
- 只用 Claude Code → `{ cursorrules: false, cursorScopedRules: false, claudeMd: true, copilot: false }`
- 全部启用 → 默认值

### 4. 栈特定规则

预设提供了常见技术栈的规则模板。如果你的技术栈不在预设中：

1. 从 `templates/rules/frontend-generic.md` 或 `templates/rules/backend-node.md` 开始
2. 修改为项目实际的框架和约定
3. 保存到 `.ai/rules/frontend.md` 和 `.ai/rules/backend.md`

### 5. 增量填充 catalog/

catalog 目录不需要一次填满。推荐节奏：

1. **第 1 天**: 列出最常用的 5-10 个组件/hooks
2. **第 1 周**: 补充工具函数和代码模式
3. **持续**: 每次 code review 发现 AI 重复造轮子时，补充到 catalog

---

## CI 集成

### GitHub Actions

如果初始化时选择了 CI 配置，会自动生成 `.github/workflows/ai-rules-check.yml`。

手动添加的方式：

```yaml
# .github/workflows/ai-rules-check.yml
name: AI Rules Sync Check
on:
  pull_request:
    paths:
      - '.ai/**'
      - '.cursorrules'
      - 'CLAUDE.md'
      - '.cursor/rules/**'
      - '.vscode/settings.json'

jobs:
  check-sync:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      - run: node .ai/tooling/sync.js
      - run: git diff --exit-code -- .cursorrules CLAUDE.md .cursor/rules/ .vscode/settings.json
```

### Pre-commit Hook

在 `package.json` 中添加 lint-staged 配置：

```json
{
  "lint-staged": {
    ".ai/**/*.md": "node .ai/tooling/sync.js"
  }
}
```

或使用 husky：

```bash
npx husky add .husky/pre-commit "node .ai/tooling/sync.js && git add .cursorrules CLAUDE.md .cursor/rules/ .vscode/settings.json"
```

---

## 团队推广

建议采用渐进式推广路径：

### 阶段 1：P0 速赢（1-2 天）

- 创建 `.ai/MAP.md`（仅核心不变量 + 导航）
- 运行 `sync.js` 生成 `.cursorrules`
- 团队成员立即获得统一的 AI 指令

### 阶段 2：P1 基础（1 周）

- 补充 `CONVENTIONS.md` 和 `rules/*.md`
- 配置 `.cursor/rules/` scoped rules
- 添加 CI 检查

### 阶段 3：P2 完善（2-4 周）

- 填充 `catalog/` 可复用资产清单
- 添加 `guardrails/` 架构约束
- 创建 `GLOSSARY.md` 业务术语表

### 阶段 4：持续维护

- 将"更新 `.ai/` 文档"纳入 code review checklist
- 定期审查 AI 生成的代码是否遵守规则
- 根据 AI 犯错模式补充新的 guardrail

---

## 常见问题

### Q: 项目已有 `.cursorrules` 怎么办？

A: `sync.js` 会覆盖 `.cursorrules`。建议将原有内容迁移到 `.ai/` 知识库的对应文件中（MAP、CONVENTIONS、rules 等），然后通过 sync 重新生成。

### Q: 多 monorepo 包怎么处理？

A: 在 `.ai/sync.config.js` 中为每个包添加 scoped rule：

```javascript
scopedRules: [
  { name: 'pkg-auth.mdc', globs: 'packages/auth/**', sourceKeys: ['rulesAuth'] },
  { name: 'pkg-billing.mdc', globs: 'packages/billing/**', sourceKeys: ['rulesBilling'] },
  // ...
]
```

对应的源文件放在 `.ai/rules/auth.md`、`.ai/rules/billing.md` 等。

### Q: 非 TypeScript 项目能用吗？

A: 可以。框架本身的工具（sync.js、init.js）是 Node.js 脚本，但生成的知识库内容与语言无关。选择"通用"预设或"Vue + Python"预设即可。

### Q: 知识库文件太多，AI 会全部读取吗？

A: 不会。渐进式披露机制确保：
- **Layer 0**（`.cursorrules`）：~100 行，始终加载
- **Layer 1**（`.cursor/rules/*.mdc`）：按编辑的目录自动加载
- **Layer 2**（`.ai/*`）：AI 需要时按需读取

### Q: 如何验证 AI 是否遵守了规则？

A: 几种方式：
1. CI 中运行 `check-sync.js` 确保配置不漂移
2. Code review 时对照 `.ai/guardrails/` 检查
3. 观察 AI 是否使用了 `catalog/` 中的组件而非重复实现

### Q: 如何升级框架版本？

A: 重新运行 `init.js` 会更新 `sync.js` 和 `check-sync.js`（工具文件），但不会覆盖你已编辑的知识库文件（`.ai/MAP.md` 等）。如需合并新模板的改进，手动 diff 对比即可。
