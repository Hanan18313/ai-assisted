# 后端规则 (Node.js)

> 继承 global.md 全局规则。以下为后端特有约定。

## API 设计

- RESTful 风格，资源命名使用复数：`/orders`、`/products`
- 列表接口统一分页：`?page=1&pageSize=20`，响应包含 `{ data, total, page, pageSize }`
- 批量操作使用 POST + body
- 版本管理通过 URL 前缀：`/api/v1/`
- 所有端点使用 zod schema 校验请求参数

## Controller 层

- 仅负责：参数校验、调用 Service、格式化响应
- 禁止包含业务逻辑
- 禁止直接调用 Repository

## Service 层

- 包含所有业务逻辑
- 通过依赖注入获取其他 Service 和 Repository
- Service 间可互相调用，但禁止循环依赖
- 事务操作使用 ORM 的事务 API

## Repository 层

- 仅负责数据访问，禁止包含业务判断逻辑
- 分页查询统一使用封装好的分页工具函数

## 数据库

- 迁移使用 ORM 的迁移工具，禁止手动修改数据库
- 表名使用 snake_case 复数形式
- 所有表必须包含：`id`、`created_at`、`updated_at`
- 软删除使用 `deleted_at` 字段

## 认证与授权

- 路由级权限使用中间件
- 数据级权限在 Service 层校验
- 公开接口需显式标记

## 缓存策略

- 写入时删除对应缓存（cache-aside 模式）
- 列表查询缓存 TTL 不超过 5 分钟
- 禁止缓存敏感数据
