# 全局规则

> 适用于所有代码的基础规则。模块级/领域级规则可覆盖此处的约定。

## 错误处理

- 所有错误必须使用 `AppError` 类或其子类，禁止 throw 裸字符串或原生 Error
- HTTP 错误响应统一格式：`{ code: string, message: string, details?: unknown }`
- 前端 catch 块中禁止 `console.error` 后静默吞掉错误，必须上报或向用户展示
- 禁止空 catch 块

## 日志

- 后端日志使用 `logger` 实例（从 `@repo/shared/logger` 导入），禁止 console.log
- 日志必须包含结构化上下文：`logger.error('msg', { orderId, tenantId, error })`
- 前端仅在开发辅助时使用 console，生产代码中禁止

## 类型安全

- 禁止使用 `any`，确需绕过类型检查时用 `unknown` + 类型收窄
- 禁止使用 `@ts-ignore`，如确需可用 `@ts-expect-error` 并附说明注释
- API 响应类型必须从 `packages/shared/src/types/api/` 导入，禁止本地重新定义

## 依赖管理

- 添加新依赖前必须检查 packages/shared 和现有依赖是否已有同类功能
- **禁止列表**（附替代方案）：

| 禁止引入       | 替代方案                      | 原因                    |
| -------------- | ----------------------------- | ----------------------- |
| moment.js      | date-fns                      | 不支持 tree-shaking     |
| lodash (完整包) | lodash-es (按需导入)          | 完整包 70KB+            |
| axios          | 内置 api-client (基于 fetch)  | 减少包体积              |
| styled-components | Tailwind CSS              | 避免运行时 CSS-in-JS    |
| class-validator | zod                          | 与当前架构不符          |
| express        | fastify                       | 已选型 Fastify          |
| mongoose       | prisma                        | 数据库为 PostgreSQL     |

## 安全

- 用户输入必须经过 zod schema 校验后再使用
- SQL 查询必须通过 Prisma ORM，禁止拼接原始 SQL
- 敏感配置必须从环境变量读取，禁止硬编码
- 密码存储使用 bcrypt/argon2，禁止 MD5/SHA 直接散列

## 测试

- 新增业务逻辑函数必须附带单元测试
- 测试文件命名：`*.test.ts` 放在同目录 `__tests__/` 下
- Mock 外部服务使用 MSW，禁止直接 mock fetch

## 命名

- 遵循 `.ai/GLOSSARY.md` 中的业务术语标准命名
- 布尔变量以 is/has/can/should 开头：`isLoading`、`hasPermission`
- 事件处理函数以 handle 开头：`handleSubmit`、`handleClick`
- 异步数据获取函数：查询用 `getXxx`/`listXxx`，变更用 `createXxx`/`updateXxx`/`deleteXxx`
