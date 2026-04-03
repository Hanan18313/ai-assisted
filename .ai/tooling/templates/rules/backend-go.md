# 后端规则 (Go)

> 继承 global.md 全局规则。以下为后端特有约定。

## API 设计

- RESTful 风格，资源命名使用复数：`/orders`、`/products`
- 列表接口统一分页：`?page=1&page_size=20`
- 版本管理通过 URL 前缀：`/api/v1/`
- 使用 struct tag 做请求参数校验

## 分层架构

### Handler 层

- 仅负责：参数绑定/校验、调用 Service、格式化 HTTP 响应
- 禁止包含业务逻辑
- 禁止直接操作数据库

### Service 层

- 包含所有业务逻辑
- 通过接口依赖注入获取其他 Service 和 Repository
- 事务操作通过 repository 层的事务方法

### Repository 层

- 仅负责数据访问，禁止包含业务判断逻辑
- 使用 ORM 或 query builder，避免拼接原始 SQL

## 错误处理

- 使用自定义错误类型，实现 `error` 接口
- 错误必须显式处理，禁止 `_ = err`
- 使用 `fmt.Errorf("context: %w", err)` 包装错误
- Handler 层统一将业务错误转换为 HTTP 状态码

## 并发

- 使用 goroutine + channel 处理并发
- 必须使用 `context.Context` 传递请求级上下文
- 长时间操作必须支持 context 取消
- 使用 `errgroup` 管理并发任务

## 数据库

- 迁移使用 golang-migrate 或框架内置工具
- 表名使用 snake_case 复数形式
- 所有表必须包含：`id`、`created_at`、`updated_at`
- 软删除使用 `deleted_at` 字段

## 测试

- 使用标准库 `testing` 包
- 测试文件命名：`*_test.go`
- 表驱动测试（table-driven tests）优先
- Mock 使用接口 + 手写实现或 mockgen
