# 前端规则 (React)

> 继承 global.md 全局规则。以下为前端特有约定。

## 组件规范

- 组件必须使用函数组件 + TypeScript
- Props 类型以 `{ComponentName}Props` 命名，在同文件内 export
- 禁止使用 `React.FC`，直接声明函数

```typescript
interface OrderListProps {
  status?: OrderStatus;
  onSelect: (order: Order) => void;
}

export function OrderList({ status, onSelect }: OrderListProps) {
  // ...
}
```

## 样式

- 使用 Tailwind CSS，禁止内联 style 对象（动态计算值除外）
- 组件库样式覆盖通过 className prop 传入，禁止全局 CSS 覆盖
- 颜色只允许使用设计系统 token
- z-index 只允许使用预定义层级变量

## 路由

- 路由定义在各 feature 目录的 `routes.tsx` 中
- 路由参数类型必须在 `types.ts` 中声明
- 路由路径使用 kebab-case

## 数据获取

- 所有 API 数据获取使用 TanStack Query，禁止 useEffect + useState 模式
- 查询 key 使用工厂函数

## 表单

- 表单使用 react-hook-form + zod resolver
- 表单校验 schema 复用后端的 zod schema（从共享包导入）
- 提交按钮必须有 loading 状态和 disabled 处理

## 状态管理

- 服务端状态（API 数据）→ TanStack Query
- 客户端全局状态 → Zustand
- 表单状态 → react-hook-form
- 局部 UI 状态 → useState/useReducer
