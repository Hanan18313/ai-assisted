# 业务术语表

> AI 在生成代码时必须使用以下标准命名，不得自行翻译或缩写。

## 核心业务概念

| 业务概念   | 英文标识（代码中使用）    | 说明                                          |
| ---------- | ------------------------ | --------------------------------------------- |
| 租户       | tenant                   | 平台客户企业，每个租户数据隔离                  |
| 工作空间   | workspace                | 租户下的逻辑分区，一个租户可有多个 workspace     |
| 采购单     | purchaseOrder (PO)       | 变量名用 `purchaseOrder`，缩写 `po` 仅用于 URL |
| 供应商     | supplier                 | 禁止用 vendor/provider，统一用 supplier         |
| SKU        | sku                      | 最小库存单位，注意与 SPU 的区别                 |
| SPU        | spu                      | 标准产品单元，一个 SPU 下有多个 SKU             |
| 审批流     | approvalFlow             | 禁止用 workflow/process 指代审批流              |
| 库存锁定   | inventoryHold            | 下单后到发货前的库存占用状态                    |
| 结算周期   | settlementCycle          | 供应商账款结算周期（T+N 天）                    |
| 价格策略   | pricingStrategy          | 针对不同租户/渠道的差异化定价规则               |

## 命名规则

| 场景            | 规则                | 示例                     |
| --------------- | ------------------- | ------------------------ |
| 数据库表名       | snake_case 复数形式  | `purchase_orders`        |
| TypeScript 类型  | PascalCase 单数     | `PurchaseOrder`          |
| API 端点         | kebab-case 复数     | `/purchase-orders`       |
| 变量名           | camelCase           | `purchaseOrder`          |
| 常量             | UPPER_SNAKE_CASE    | `MAX_RETRY_COUNT`        |
| 事件名           | PascalCase 过去式    | `OrderCreated`           |
| 枚举值           | UPPER_SNAKE_CASE    | `ORDER_STATUS.PENDING`   |

## 状态枚举标准命名

### 订单状态

```typescript
enum OrderStatus {
  DRAFT = 'DRAFT',
  PENDING_APPROVAL = 'PENDING_APPROVAL',
  APPROVED = 'APPROVED',
  PROCESSING = 'PROCESSING',
  SHIPPED = 'SHIPPED',
  DELIVERED = 'DELIVERED',
  CANCELLED = 'CANCELLED',
  REFUNDED = 'REFUNDED',
}
```

### 审批状态

```typescript
enum ApprovalStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  WITHDRAWN = 'WITHDRAWN',
}
```

## 易混淆术语澄清

| 容易混淆的       | 正确用法                                    |
| ---------------- | ------------------------------------------- |
| user vs member   | `user` 指平台用户（可跨租户），`member` 指租户内成员 |
| price vs amount  | `price` 指单价，`amount` 指总金额            |
| delete vs remove | `delete` 指物理删除，`remove` 指逻辑删除（软删除）|
| role vs permission | `role` 是角色（如 admin），`permission` 是具体权限点 |
