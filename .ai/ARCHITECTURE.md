# 架构概览

## 系统架构

```
┌─────────────┐     ┌──────────────┐     ┌──────────────┐
│   Browser    │────▶│   CDN/LB     │────▶│   apps/web   │
│  (React SPA) │     │  (CloudFront)│     │   (Vite SSG) │
└─────────────┘     └──────────────┘     └──────────────┘
                                                │
                                                │ REST API
                                                ▼
                                         ┌──────────────┐
                                         │   apps/api   │
                                         │  (Fastify)   │
                                         └──────┬───────┘
                                                │
                          ┌─────────────────────┼─────────────────────┐
                          │                     │                     │
                          ▼                     ▼                     ▼
                   ┌──────────┐          ┌──────────┐          ┌──────────┐
                   │ PostgreSQL│          │  Redis   │          │   S3     │
                   │ (Prisma)  │          │ (Cache)  │          │ (Files)  │
                   └──────────┘          └──────────┘          └──────────┘
```

## 前端架构

### Feature-Based 模块化

```
apps/web/src/
├── app/                    # 应用骨架（路由、Provider、全局错误边界）
├── features/               # 业务功能模块（每个模块自治）
│   ├── orders/
│   │   ├── components/     # 业务组件
│   │   ├── hooks/          # 业务 hooks
│   │   ├── stores/         # Zustand stores（仅客户端状态）
│   │   ├── types.ts        # 模块内类型
│   │   └── routes.tsx      # 模块路由
│   ├── products/
│   └── platform/
├── shared/                 # 跨 feature 共享代码
│   ├── components/         # 通用业务组件
│   ├── stores/             # 全局 store
│   └── constants/          # 共享常量
└── styles/                 # 全局样式（Tailwind 配置覆盖等）
```

### 状态管理分层

| 状态类型            | 工具              | 示例                           |
| ------------------- | ----------------- | ------------------------------ |
| 服务端状态（API 数据）| TanStack Query v5 | 商品列表、订单详情、用户信息    |
| 客户端全局状态       | Zustand v4        | 主题设置、侧边栏折叠、全局筛选  |
| 表单状态            | react-hook-form v7 | 创建订单表单、商品编辑表单      |
| 局部 UI 状态        | useState/useReducer | Modal 开关、Tab 切换           |

## 后端架构

### 分层结构（每个模块内部）

```
modules/{name}/
├── {name}.controller.ts   # 路由处理：参数校验 + 响应格式化
├── {name}.service.ts      # 业务逻辑：可调用其他 service
├── {name}.repository.ts   # 数据访问：仅此层可使用 Prisma
├── {name}.schema.ts       # Zod 校验 schema（请求/响应）
├── {name}.types.ts        # 模块内部类型
└── __tests__/             # 单元测试
```

### 调用规则

- Controller → Service → Repository（单向，禁止反向）
- Controller 禁止直接调用 Repository
- Repository 禁止包含业务逻辑
- Service 间可互相调用，但禁止循环依赖

## 多租户隔离策略

- 数据隔离：每条数据包含 `tenantId` 字段，查询时自动注入 tenant 过滤
- 中间件自动从 JWT 提取 tenantId 注入请求上下文
- Prisma 使用 middleware 自动添加 tenant 过滤条件
- 禁止在业务代码中手动拼接 tenantId 过滤（由基础设施层处理）

## 关键技术决策索引

| 决策             | ADR 编号 | 状态   |
| ---------------- | -------- | ------ |
| 状态管理策略     | ADR-001  | 已采纳 |
| API 层设计       | ADR-002  | 已采纳 |
| HTTP 客户端选型  | ADR-003  | 已采纳 |
| Web 框架选型     | ADR-004  | 已采纳 |
| 金额精度方案     | ADR-005  | 已采纳 |
