# 后端规则 (Python)

> 继承 global.md 全局规则。以下为后端特有约定。

## API 设计

- RESTful 风格，资源命名使用复数：`/orders`、`/products`
- 列表接口统一分页：`?page=1&page_size=20`
- 版本管理通过 URL 前缀：`/api/v1/`
- 使用 Pydantic model 校验请求参数

## 分层架构

### Router / View 层

- 仅负责：参数校验、调用 Service、格式化响应
- 禁止包含业务逻辑
- 禁止直接操作数据库

### Service 层

- 包含所有业务逻辑
- 通过依赖注入获取其他 Service 和 Repository
- 事务操作使用 ORM 的事务管理

### Repository / DAO 层

- 仅负责数据访问，禁止包含业务判断逻辑
- 使用 ORM 查询，禁止拼接原始 SQL

## 类型标注

- 所有函数必须有完整的类型标注（参数和返回值）
- 使用 `from __future__ import annotations` 启用延迟标注
- 数据模型使用 Pydantic BaseModel 或 dataclass

## 异步

- 异步框架（如 FastAPI）中使用 `async def`
- I/O 密集操作使用异步客户端
- CPU 密集操作使用线程池或进程池

## 数据库

- 迁移使用 Alembic 或框架内置工具
- 表名使用 snake_case 复数形式
- 所有表必须包含：`id`、`created_at`、`updated_at`
- 软删除使用 `deleted_at` 字段

## 测试

- 使用 pytest 作为测试框架
- 测试文件命名：`test_*.py`
- 使用 fixture 管理测试状态和依赖注入
