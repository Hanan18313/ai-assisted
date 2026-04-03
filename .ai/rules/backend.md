# 后端规则

> 继承 global.md 全局规则。以下为后端特有约定。

## API 设计

- RESTful 风格，资源命名使用复数：`/orders`、`/products`
- 列表接口统一分页：`?page=1&pageSize=20`，响应包含 `{ data, total, page, pageSize }`
- 批量操作使用 POST + body，不要用 URL 参数传 ID 列表
- 版本管理通过 URL 前缀：`/api/v1/orders`
- 所有端点使用 zod schema 校验请求参数（路径参数、查询参数、body）

## Controller 层

- 仅负责：参数校验、调用 Service、格式化响应
- 禁止包含业务逻辑
- 禁止直接调用 Repository
- 使用装饰器标注路由元数据

```typescript
export async function createOrder(
  request: FastifyRequest<{ Body: CreateOrderInput }>,
  reply: FastifyReply,
) {
  const input = createOrderSchema.parse(request.body);
  const order = await orderService.create(request.tenantId, input);
  return reply.status(201).send({ data: order });
}
```

## Service 层

- 包含所有业务逻辑
- 通过依赖注入获取其他 Service 和 Repository
- Service 间可互相调用，但禁止循环依赖
- 对外暴露的方法必须进行权限校验（通过装饰器或显式调用）
- 事务操作使用 `prisma.$transaction()`

## Repository 层

- 仅负责数据访问，禁止包含业务判断逻辑
- 所有查询自动注入 tenantId 过滤（通过 Prisma middleware）
- 复杂查询使用 Prisma 的 fluent API，禁止原始 SQL
- 分页查询统一使用 `paginateQuery` 工具函数

## 数据库

- 迁移使用 Prisma Migrate，禁止手动修改数据库
- 表名使用 snake_case 复数形式
- 所有表必须包含：`id`、`tenantId`、`createdAt`、`updatedAt`
- 软删除使用 `deletedAt` 字段（时间戳或 null）
- 索引命名：`idx_{table}_{columns}`
- 外键命名：`fk_{table}_{ref_table}`

## 认证与授权

- JWT 认证，token 包含 `userId`、`tenantId`、`roles`
- 路由级权限使用中间件：`requirePermission('orders:write')`
- 数据级权限在 Service 层校验
- 公开接口显式标记 `@public`，默认所有接口需认证

## 缓存策略

- 使用 Redis 作为缓存层
- 缓存 key 规范：`{service}:{tenantId}:{entity}:{id}`
- 写入时删除对应缓存（cache-aside 模式）
- 列表查询缓存 TTL 不超过 5 分钟
- 禁止缓存敏感数据（token、密码等）
