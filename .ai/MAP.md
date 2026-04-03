# 项目地图

> 本文件是 AI 工具的入口地图。只含核心不变式和导航索引，详细规则按需加载。

## 项目概要

SaaS 多租户电商后台管理系统（B2B），服务 ~200 租户。
技术栈：React 18 + TS 5.3 + Vite 5 + Zustand 4 + TanStack Query 5 | Node 20 + Fastify 4 + Prisma 5 + PostgreSQL 15

```
monorepo (pnpm workspace)
├── apps/web          # 前端 React SPA
├── apps/api          # 后端 Fastify API
├── packages/ui       # 共享 UI 组件库
├── packages/shared   # 共享类型与工具（叶子包）
└── packages/db       # Prisma schema 与数据库工具
```

当前阶段：v2.3 开发中 | Redux → Zustand 迁移进行中（~70%）| `apps/web/src/legacy/` 为技术债，不要参考

## 核心不变式（违反将被 CI 阻断）

**1. 依赖方向严格单向**
```
apps/web → packages/ui → packages/shared ← packages/db ← apps/api
```
apps/web 禁止依赖 packages/db 和 apps/api；apps/api 禁止依赖 packages/ui 和 apps/web。

**2. Feature 模块间禁止直接 import**
`features/orders/` 不可 import `features/products/`。跨模块通信通过 `src/shared/` 或 Zustand 全局 store。

**3. 类型安全底线**
禁止 `any`（用 `unknown` + 类型收窄），禁止 `@ts-ignore`（用 `@ts-expect-error` + 说明）。

**4. 所有 API 请求走统一客户端**
必须使用 `packages/shared/src/api-client.ts`，禁止裸用 fetch/axios。

**5. 新代码禁止 Redux**
新功能必须用 Zustand（客户端状态）或 TanStack Query（服务端状态）。待迁移模块维持 Redux 现状，不做部分迁移。

## 导航索引 — 做这件事之前，先读这个文件

| 你要做什么 | 先读 |
|-----------|------|
| 写前端组件/页面 | `.ai/catalog/components.md` + `.ai/catalog/hooks.md` |
| 写后端模块 | `.ai/catalog/patterns.md`（CRUD 模式） |
| 涉及金额计算 | `.ai/catalog/utils.md`（money 部分） |
| 架构决策 | `.ai/ARCHITECTURE.md` + `.ai/adr/` |
| 命名犹豫 | `.ai/GLOSSARY.md` |
| 涉及迁移中的模块 | `.ai/guardrails/migration-status.md` |
| 新增依赖 | `.ai/guardrails/tech-constraints.md`（禁止列表） |
| 跨模块 import | `.ai/guardrails/dependency-graph.md` |
| 新增后端模块 | `.ai/guardrails/module-boundaries.md`（Checklist） |

## 知识库结构

```
.ai/
├── MAP.md              ← 你在这里（入口地图）
├── CONTEXT.md          # 项目总纲（团队分工、完整技术栈）
├── CONVENTIONS.md      # 编码规范（错误处理、日志、安全、测试）
├── ARCHITECTURE.md     # 架构概览（系统图、分层、多租户策略）
├── GLOSSARY.md         # 业务术语表（标准命名、枚举）
├── rules/
│   ├── global.md       # 全局规则（所有代码）
│   ├── frontend.md     # 前端规则（组件、样式、路由、状态管理）
│   ├── backend.md      # 后端规则（API、Controller/Service/Repo、缓存）
│   └── shared.md       # 共享包规则（packages/*）
├── guardrails/
│   ├── dependency-graph.md   # 依赖方向约束
│   ├── tech-constraints.md   # 技术栈禁止列表
│   ├── migration-status.md   # 迁移进度追踪
│   └── module-boundaries.md  # 模块职责边界
├── catalog/
│   ├── components.md   # UI 组件清单（优先复用）
│   ├── hooks.md        # 自定义 Hooks 清单
│   ├── utils.md        # 工具函数清单
│   └── patterns.md     # 标准代码模式
└── adr/                # 架构决策记录
```
