# 编码规范

> 本文件定义项目级编码规范。AI 生成代码时必须遵守。

## 错误处理

### 后端

- 所有错误必须使用 `AppError` 类或其子类，禁止 throw 裸字符串或原生 Error
- HTTP 错误响应统一格式：

```typescript
interface ErrorResponse {
  code: string;        // 业务错误码，如 'ORDER_NOT_FOUND'
  message: string;     // 人类可读消息
  details?: unknown;   // 可选的详细信息（校验错误字段等）
}
```

- Service 层抛出业务异常（如 `NotFoundError`、`ConflictError`），Controller 层统一捕获转换为 HTTP 响应
- 禁止在 catch 块中静默吞掉异常，必须至少记录日志

### 前端

- API 请求错误统一由 `api-client` 拦截处理，业务代码只需处理特殊情况
- 组件渲染错误使用 ErrorBoundary 捕获
- 禁止 `catch (e) {}` 空处理

## 日志

### 后端

- 使用 `logger` 实例（从 `@repo/shared/logger` 导入），禁止 console.log
- 日志必须包含结构化上下文：

```typescript
logger.error('Order creation failed', { orderId, tenantId, error });
logger.info('Payment processed', { orderId, amount, provider, durationMs });
```

- 敏感字段自动脱敏（password、token、authorization）

### 前端

- 生产代码中禁止 console.log/console.error
- 错误上报使用 Sentry SDK：`Sentry.captureException(error, { extra: context })`
- 开发环境的 debug 日志使用 `import.meta.env.DEV && console.debug(...)`

## 类型安全

- 禁止使用 `any`，确需绕过类型检查时用 `unknown` + 类型收窄
- 禁止使用 `@ts-ignore`，如确需可用 `@ts-expect-error` 并附说明
- API 响应类型必须从 `packages/shared/src/types/api/` 导入，禁止本地重新定义
- 函数参数和返回值必须显式声明类型（禁止依赖隐式推断的复杂类型）

## 异步与并发

- 异步函数使用 async/await，禁止 `.then()` 链式调用（Promise.all 除外）
- 需要并行执行时使用 `Promise.all`/`Promise.allSettled`，禁止顺序 await
- 数据库事务使用 `prisma.$transaction()`，禁止手动管理事务状态

## 安全

- 用户输入必须经过 zod schema 校验后再使用
- SQL 查询必须通过 Prisma ORM，禁止拼接原始 SQL
- 敏感配置必须从环境变量读取，禁止硬编码
- 前端禁止使用 `dangerouslySetInnerHTML`（除非经过 DOMPurify 处理）
- API 端点必须有认证中间件（公开接口需显式标记 `@public`）

## 测试

- 新增业务逻辑函数必须附带单元测试
- 测试文件命名：`*.test.ts`，放在同级 `__tests__/` 目录下
- Mock 外部服务使用 MSW，禁止直接 mock fetch/axios
- 测试断言使用精确匹配（`toEqual`），避免 `toMatchObject`（除非明确需要部分匹配）
- 异步测试必须正确 await，禁止 fire-and-forget 式测试

## 代码组织

- 单个文件不超过 300 行（超过应拆分）
- 单个函数不超过 50 行（超过应提取子函数）
- 导出函数/组件放在文件顶部，辅助函数放在底部
- 相关常量与类型与使用它们的代码放在一起，不要集中到一个巨大的 constants.ts
