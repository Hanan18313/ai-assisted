# 工具函数清单

> AI 在生成工具代码前必须先查阅此清单，禁止重复实现已有功能。

## 金额处理

### `money`

- **路径**: `packages/shared/src/utils/money.ts`
- **用途**: 基于 Dinero.js 的金额计算封装，避免浮点精度问题
- **关键函数**:
  - `money(amount: number, currency?: string)` — 创建金额对象
  - `formatMoney(money: Money)` — 格式化为显示字符串（如 ¥1,234.56）
  - `addMoney(a: Money, b: Money)` — 安全加法
  - `multiplyMoney(money: Money, factor: number)` — 安全乘法
- **注意**: 禁止在任何涉及金额的计算中使用 JS 原生浮点运算

## 日期处理

### `dateUtils`

- **路径**: `packages/shared/src/utils/date.ts`
- **用途**: 基于 date-fns 的日期工具
- **关键函数**:
  - `formatDate(date: Date, format?: string)` — 格式化日期
  - `formatDateTime(date: Date)` — 格式化日期时间
  - `formatRelative(date: Date)` — 相对时间（如 "3 小时前"）
  - `isWithinBusinessHours(date: Date)` — 判断是否在工作时间

## 校验工具

### `validators`

- **路径**: `packages/shared/src/utils/validators.ts`
- **关键函数**:
  - `isValidPhone(phone: string)` — 手机号校验（支持 +86）
  - `isValidEmail(email: string)` — 邮箱校验
  - `isValidIdCard(id: string)` — 身份证号校验
  - `isValidUnifiedCreditCode(code: string)` — 统一社会信用代码校验

## 字符串处理

### `stringUtils`

- **路径**: `packages/shared/src/utils/string.ts`
- **关键函数**:
  - `truncate(str: string, maxLength: number)` — 截断并添加省略号
  - `maskPhone(phone: string)` — 手机号脱敏（138****1234）
  - `maskIdCard(id: string)` — 身份证脱敏
  - `generateOrderNo(prefix: string)` — 生成业务单号

## 分页工具

### `paginateQuery`

- **路径**: `packages/shared/src/utils/pagination.ts`
- **用途**: Prisma 分页查询封装
- **签名**: `paginateQuery<T>(model: PrismaModel, params: PaginationParams): Promise<PaginatedResult<T>>`

## 错误处理

### `AppError` 及子类

- **路径**: `packages/shared/src/errors.ts`
- **导出类**:
  - `AppError` — 基类
  - `NotFoundError` — 404
  - `ConflictError` — 409
  - `ValidationError` — 400
  - `UnauthorizedError` — 401
  - `ForbiddenError` — 403

## API 客户端

### `apiClient`

- **路径**: `packages/shared/src/api-client.ts`
- **用途**: 统一 HTTP 客户端（基于 fetch），自动处理认证 token、错误转换、重试
- **注意**: 所有 API 请求必须通过此客户端，禁止裸用 fetch/axios
