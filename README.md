# AI 协作开发治理方案

针对多人使用 AI 辅助工具共同开发和维护大型项目时的 38+ 个痛点，提供一套可落地的系统性治理方案。

## 方案架构

```
┌─────────────────────────────────────────────────────┐
│            Layer 3: 团队治理层                        │
│  责任制度 · 技能保鲜 · 生产力度量 · 知识共享 · 成本管理  │
├─────────────────────────────────────────────────────┤
│            Layer 2: 质量保障层                        │
│  Review增强 · 测试增强 · 安全门禁 · 技术债治理 · 可观测性 │
├─────────────────────────────────────────────────────┤
│            Layer 1: 工程规范层                        │
│  项目知识库 · 分层规则 · 架构护栏 · 资产清单 · 多工具同步  │
└─────────────────────────────────────────────────────┘
```

## 渐进式披露架构

知识库采用三层渐进式披露（灵感来自 [OpenAI Harness Engineering](https://openai.com/index/harness-engineering/)），避免将所有规则一次性塞入 AI 上下文：

```
┌──────────────────────────────────────────────────────┐
│  Layer 0: 地图层 (.cursorrules ~80行，始终注入)        │
│  项目概要 · 5条核心不变式 · 导航决策树                  │
├──────────────────────────────────────────────────────┤
│  Layer 1: 作用域层 (.cursor/rules/*.mdc，按目录加载)   │
│  前端规则 · 后端规则 · 共享包规则 · 测试规范            │
├──────────────────────────────────────────────────────┤
│  Layer 2: 按需引用 (.ai/ 文件，AI 需要时主动读取)      │
│  组件清单 · Hooks清单 · 架构概览 · 术语表 · ADR        │
└──────────────────────────────────────────────────────┘
```

`npm run ai:sync` 从 `.ai/` 知识库自动生成各层配置，确保 Cursor、Claude Code、Copilot 三种工具同步。

## 目录结构

```
ai-collab-governance/
├── .ai/                          # 项目 AI 知识库 (Single Source of Truth)
│   ├── MAP.md                    # 入口地图（核心不变式 + 导航索引）
│   ├── CONTEXT.md                # 项目总纲
│   ├── ARCHITECTURE.md           # 架构概览
│   ├── CONVENTIONS.md            # 编码规范
│   ├── GLOSSARY.md               # 业务术语表
│   ├── rules/                    # 分层规则
│   │   ├── global.md             # 全局规则
│   │   ├── frontend.md           # 前端规则
│   │   ├── backend.md            # 后端规则
│   │   └── shared.md             # 共享层规则
│   ├── adr/                      # 架构决策记录
│   ├── guardrails/               # 架构护栏
│   │   ├── dependency-graph.md   # 依赖方向约束
│   │   ├── tech-constraints.md   # 技术栈约束
│   │   ├── migration-status.md   # 迁移进度追踪
│   │   └── module-boundaries.md  # 模块职责边界
│   ├── catalog/                  # 可复用资产清单
│   │   ├── hooks.md              # 自定义 Hooks
│   │   ├── components.md         # UI 组件
│   │   ├── utils.md              # 工具函数
│   │   └── patterns.md           # 常用代码模式
│   └── tooling/                  # 工具脚本
│       ├── sync.js               # 多工具配置同步（三层生成）
│       ├── check-sync.js         # 同步检查
│       ├── init.js               # CLI 初始化向导
│       ├── templates/            # 模板文件（供 init.js 使用）
│       └── presets/              # 技术栈预设（react-node / vue-python / generic）
├── .cursor/rules/                # Layer 1: 按目录自动加载的规则（自动生成）
│   ├── frontend.mdc              # apps/web/** 触发
│   ├── backend.mdc               # apps/api/** 触发
│   ├── packages.mdc              # packages/** 触发
│   └── testing.mdc               # *.test.* / __tests__/** 触发
├── .github/
│   ├── workflows/
│   │   ├── ai-rules-check.yml    # AI 规则合规 CI
│   │   ├── quality-gates.yml     # 统一质量门禁
│   │   ├── security-gates.yml    # 安全扫描
│   │   ├── tech-debt-metrics.yml # 技术债度量
│   │   └── ai-code-audit.yml     # 月度 AI 代码审计
│   ├── PULL_REQUEST_TEMPLATE.md  # PR 模板
│   └── review-checklist-ai.yml   # Review Checklist
├── .semgrep/
│   └── ai-antipatterns.yml       # AI 安全反模式规则
├── .quality-gates/
│   ├── test-requirements.yml     # 测试要求
│   └── observability-requirements.yml  # 可观测性要求
├── src/observability/            # 可观测性标准模板
│   ├── logger.ts                 # 结构化日志
│   ├── metrics.ts                # OpenTelemetry 指标
│   └── tracing.ts                # 分布式追踪
├── docs/
│   ├── governance/               # 团队治理制度
│   │   ├── ai-responsibility-policy.md   # AI 使用责任制度
│   │   ├── skill-preservation.md         # 技能保鲜机制
│   │   ├── productivity-metrics.md       # 生产力度量体系
│   │   └── knowledge-sharing.md          # 知识共享与成长
│   └── templates/                # 文档模板
│       ├── ai-usage-decision-log.md      # AI 使用决策日志
│       └── pr-ai-classification.md       # PR AI 分级指南
├── .dependency-cruiser.cjs       # 依赖方向检查配置
├── .gitleaks.toml                # 密钥泄露检测配置
├── .jscpd.json                   # 代码重复检测配置
├── stryker.config.json           # 变异测试配置
├── .husky/pre-commit             # Pre-commit Hook
└── package.json
```

## 快速开始

### P0 速赢（1-2 天见效）

1. 将 `.ai/` 目录复制到你的项目根目录
2. 根据项目实际情况修改 `.ai/CONTEXT.md` 和 `.ai/MAP.md`（核心不变式）
3. 运行同步脚本生成各工具配置（三层渐进式披露）：

```bash
npm run ai:sync
# 生成: .cursorrules (地图层) + .cursor/rules/*.mdc (作用域层) + CLAUDE.md + Copilot config
```

4. 将 `.github/PULL_REQUEST_TEMPLATE.md` 复制到你的项目

### P1 基础（3-6 周）

1. 完善 `.ai/` 知识库的所有文件（rules、guardrails、catalog）
2. 配置 CI 流水线（从 `.github/workflows/` 复制并调整）
3. 设置 pre-commit hooks
4. 团队培训：介绍新规范和流程

### P2 深化（7-12 周）

1. 启用 PR 分级和自动标签
2. 集成安全扫描工具（Semgrep、Trivy、Gitleaks）
3. 引入变异测试和复杂度门禁
4. 部署可观测性模板到服务中

### P3 治理（3-6 月）

1. 正式发布 AI 使用责任制度
2. 实施分级任务制度
3. 部署 DEEP 指标仪表盘
4. 启动新人 90 天培养计划

### P4 成熟（6-12 月）

1. 开展首次「裸机冲刺周」
2. 启动年度基础能力认证
3. 建立月度 AI 代码审计机制
4. 实施季度 ROI 评估

## 核心命令

```bash
npm run ai:sync    # 从 .ai/ 生成三层配置: .cursorrules + .cursor/rules/*.mdc + CLAUDE.md + Copilot
npm run ai:check   # 检查所有生成文件是否与 .ai/ 知识库同步
```

## 适用范围

- 使用 Cursor、Copilot、Claude Code 等 AI 辅助工具的开发团队
- 5 人以上的工程团队
- 中大型 Web 应用项目（前后端分离、微服务）
- 需要长期维护的商业项目

## 集成到其他项目

治理框架可以一键注入到任意技术栈的已有工程中。

### 自动集成（推荐）

```bash
# 方式 A：从治理仓库运行，注入到目标项目
node /path/to/ai-collab-governance/.ai/tooling/init.js --target /path/to/my-project

# 方式 B：使用 npm script
npm run ai:init -- --target /path/to/my-project
```

#### 交互式向导

向导会依次询问 7 个问题：

| 步骤 | 问题 | 示例 |
|------|------|------|
| 1 | 项目名称 | `my-ecommerce` |
| 2 | 一句话描述 | `B2B 电商后台系统` |
| 3 | 技术栈预设 | `[1] React + Node.js` / `[2] Vue + Python` / `[3] 通用` |
| 4 | 仓库主要目录 | `apps/web, apps/api, packages/shared`（按回车用预设默认值） |
| 5 | AI 工具 | 多选，如 `1,2` = Cursor + Claude Code |
| 6 | 当前阶段 | `v2.0 开发中` |
| 7 | 是否含 CI 配置 | `[1] 是` |

完成后自动生成 ~20 个知识库文件，并运行首次 sync 生成 `.cursorrules`、`.cursor/rules/*.mdc`、`CLAUDE.md` 等。

#### 生成后的目标项目结构

```
目标项目/
├── .ai/
│   ├── MAP.md                    # 项目地图（AI 首先读取）
│   ├── CONTEXT.md                # 项目总纲
│   ├── CONVENTIONS.md            # 编码规范
│   ├── GLOSSARY.md               # 业务术语表
│   ├── rules/
│   │   ├── global.md             # 全局规则
│   │   ├── frontend.md           # 前端规则（按预设选择 React/Vue/通用）
│   │   ├── backend.md            # 后端规则（按预设选择 Node/Python/Go）
│   │   └── shared.md             # 共享包规则
│   ├── guardrails/
│   │   ├── dependency-graph.md   # 依赖方向约束
│   │   └── tech-constraints.md   # 技术栈约束
│   ├── catalog/
│   │   ├── components.md         # 组件清单（骨架，待填充）
│   │   ├── hooks.md              # Hooks 清单
│   │   ├── utils.md              # 工具函数清单
│   │   └── patterns.md           # 代码模式
│   ├── adr/_template.md          # ADR 模板
│   ├── sync.config.js            # sync 配置（控制 glob、输出开关）
│   └── tooling/
│       ├── sync.js               # 多工具同步脚本
│       └── check-sync.js         # 同步检查脚本
├── .cursorrules                  # 自动生成 — Layer 0 地图
├── .cursor/rules/                # 自动生成 — Layer 1 分层规则
├── CLAUDE.md                     # 自动生成 — Claude Code 指令
└── .github/                      # 可选 — CI 工作流 + PR 模板
```

#### 后续编辑与同步

```bash
# 编辑 .ai/ 下的知识库文件后，重新生成 AI 配置
node .ai/tooling/sync.js

# 校验生成文件是否与源文件同步
node .ai/tooling/check-sync.js
```

### 内置预设

| 预设 | 前端规则 | 后端规则 | 默认目录 |
|------|----------|----------|----------|
| React + Node.js | React 18 + Tailwind + Zustand + TanStack Query | Node.js + Fastify + Prisma | `apps/web/**`, `apps/api/**`, `packages/**` |
| Vue + Python | Vue 3 + Pinia + VueQuery | Python + FastAPI + SQLAlchemy | `src/frontend/**`, `src/backend/**` |
| 通用 | 无框架假设 | Node.js 基础 | `src/frontend/**`, `src/backend/**` |

### `sync.config.js` 配置说明

生成的配置文件控制 sync 行为，可按项目需求手动调整：

```javascript
module.exports = {
  scopedRules: [
    { name: 'frontend.mdc', globs: 'apps/web/**', sourceKeys: ['rulesFrontend'] },
    { name: 'backend.mdc',  globs: 'apps/api/**', sourceKeys: ['rulesBackend'] },
    // 按需添加更多 scoped rules...
  ],
  outputs: {
    cursorrules: true,        // 生成 .cursorrules
    cursorScopedRules: true,  // 生成 .cursor/rules/*.mdc
    claudeMd: true,           // 生成 CLAUDE.md
    copilot: false,           // 生成 .vscode/settings.json Copilot 指令
  },
};
```

### 手动集成

适合需要深度定制的项目，参见 [docs/integration-guide.md](docs/integration-guide.md)。

## 定制指南

本方案基于 React + Node.js + TypeScript 技术栈设计，但核心理念（三层治理 + 渐进式披露）适用于任何技术栈。需要定制的部分：

- `.ai/MAP.md` — 替换为你的项目核心不变式和导航索引
- `.ai/CONTEXT.md` — 替换为你的项目信息
- `.ai/rules/` — 调整为你的技术栈规范（可参考 `templates/rules/` 中的预制模板）
- `.ai/catalog/` — 填入你的项目可复用资产（建议增量填充，先列 5-10 个最常用的）
- `.ai/sync.config.js` — 调整 glob 模式匹配实际目录结构，按需开关输出
- `.semgrep/` — 根据语言调整检测规则
- CI 配置 — 根据项目实际的测试/构建工具调整
