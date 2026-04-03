# 项目总纲

> 本文件是 AI 理解项目的入口。所有 AI 工具在生成代码前应首先阅读此文件。

## 一句话描述

SaaS 多租户电商后台管理系统，服务 B2B 场景，当前服务 ~200 租户。

## 技术栈

- 前端：React 18 + TypeScript 5.3 + Vite 5 + Zustand 4 + TanStack Query 5
- 后端：Node.js 20 + Fastify 4 + Prisma 5 + PostgreSQL 15
- 部署：Docker + Kubernetes + AWS EKS
- 监控：Datadog APM + Sentry
- 测试：Vitest + Testing Library + MSW + Playwright

## 仓库结构

```
monorepo (pnpm workspace)
├── apps/web          # 前端主应用
├── apps/api          # 后端 API 服务
├── packages/ui       # 共享 UI 组件库（内部 npm 包）
├── packages/shared   # 共享类型与工具函数
└── packages/db       # Prisma schema 与数据库工具
```

## 当前阶段

- v2.3 开发中，Q2 目标：多租户权限重构 + 订单模块性能优化
- 正在进行的迁移：Redux → Zustand（进度 ~70%，详见 guardrails/migration-status.md）
- 技术债：apps/web/src/legacy/ 目录下为旧代码，不要参考其模式

## 关键约定（完整版见 CONVENTIONS.md）

- 所有 API 请求必须经过 `packages/shared/src/api-client.ts`，禁止裸用 fetch/axios
- 状态管理：服务端状态用 TanStack Query，客户端状态用 Zustand，表单状态用 react-hook-form
- 错误处理：统一使用 AppError 类（见 packages/shared/src/errors.ts）
- 日期处理：统一使用 date-fns，禁止引入 moment/dayjs
- 日志：后端使用 pino 结构化日志，前端生产环境禁止 console.log

## 团队分工

| 域      | 负责人    | 前端路径                              | 后端路径                             |
| ------- | --------- | ------------------------------------- | ------------------------------------ |
| 订单域  | 张三、李四 | apps/web/src/features/orders/         | apps/api/src/modules/orders/         |
| 商品域  | 王五、赵六 | apps/web/src/features/products/       | apps/api/src/modules/products/       |
| 平台域  | 钱七      | apps/web/src/features/platform/       | apps/api/src/modules/platform/       |

## AI 协作须知

1. 生成代码前，先查阅 `.ai/catalog/` 下的可复用资产清单，优先复用已有实现
2. 遵守 `.ai/rules/` 下的分层规则，模块级规则覆盖全局规则
3. 遵守 `.ai/guardrails/` 下的架构约束，不得违反依赖方向和技术栈限制
4. 业务术语使用 `.ai/GLOSSARY.md` 中的标准命名
5. 重大设计决策参考 `.ai/adr/` 中的架构决策记录
