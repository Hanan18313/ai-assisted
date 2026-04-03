# 自定义 Hooks 清单

> AI 在生成代码前必须先查阅此清单。如果已有 Hook 满足需求，直接 import 使用，禁止重复实现。

## 数据获取类

### `useQueryWithTenant`

- **路径**: `packages/shared/src/hooks/use-query-with-tenant.ts`
- **用途**: 自动注入当前租户 ID 的 TanStack Query 封装
- **签名**: `useQueryWithTenant<T>(key: string[], fetcher: (tenantId: string) => Promise<T>, options?)`
- **使用场景**: 所有需要租户隔离的 API 请求

```typescript
const { data: orders } = useQueryWithTenant(
  ['orders', { status }],
  (tenantId) => orderService.list(tenantId, { status })
);
```

### `usePaginatedQuery`

- **路径**: `packages/shared/src/hooks/use-paginated-query.ts`
- **用途**: 分页查询封装，自动处理页码、pageSize、总数
- **签名**: `usePaginatedQuery<T>(key: string[], fetcher, options?)`
- **返回值**: `{ data, pagination: { page, pageSize, total, totalPages }, setPage, setPageSize }`
- **注意**: 内部已集成 useQueryWithTenant，无需再嵌套

### `useMutationWithToast`

- **路径**: `packages/shared/src/hooks/use-mutation-with-toast.ts`
- **用途**: 变更操作封装，自动处理 loading、成功/失败 toast 通知
- **签名**: `useMutationWithToast<TData, TVariables>(mutationFn, options?)`

## 权限类

### `usePermission`

- **路径**: `packages/shared/src/hooks/use-permission.ts`
- **用途**: 检查当前用户是否具有某权限
- **签名**: `usePermission(permission: Permission | Permission[]): { allowed: boolean; loading: boolean }`

```typescript
const { allowed } = usePermission('orders:write');
if (!allowed) return <NoAccess />;
```

### `useCurrentTenant`

- **路径**: `packages/shared/src/hooks/use-current-tenant.ts`
- **用途**: 获取当前租户信息
- **返回值**: `{ tenant: Tenant; tenantId: string; isLoading: boolean }`

### `useCurrentUser`

- **路径**: `packages/shared/src/hooks/use-current-user.ts`
- **用途**: 获取当前用户信息和角色
- **返回值**: `{ user: User; roles: Role[]; isLoading: boolean }`

## 表单类

### `useFormWithAutoSave`

- **路径**: `packages/shared/src/hooks/use-form-with-auto-save.ts`
- **用途**: 基于 react-hook-form 的自动保存表单
- **签名**: `useFormWithAutoSave<T>(options: UseFormProps<T> & { saveKey: string; debounceMs?: number })`

## UI 类

### `useDisclosure`

- **路径**: `packages/ui/src/hooks/use-disclosure.ts`
- **用途**: Modal/Drawer/Popover 开关状态管理
- **签名**: `useDisclosure(initial?: boolean): { isOpen, onOpen, onClose, onToggle }`
- **注意**: 禁止手写 `const [open, setOpen] = useState(false)` 来控制 Modal

### `useDebounce`

- **路径**: `packages/shared/src/hooks/use-debounce.ts`
- **用途**: 值防抖，常用于搜索输入
- **签名**: `useDebounce<T>(value: T, delay: number): T`

### `useMediaQuery`

- **路径**: `packages/ui/src/hooks/use-media-query.ts`
- **用途**: 响应式媒体查询
- **签名**: `useMediaQuery(query: string): boolean`
