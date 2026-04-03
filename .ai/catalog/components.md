# UI 组件清单

> AI 在生成页面/组件代码前必须先查阅此清单，优先复用已有组件。

## 数据展示

### `DataTable`

- **路径**: `packages/ui/src/components/DataTable`
- **用途**: 通用数据表格，内置排序、分页、筛选、列配置
- **注意**: 所有列表页面必须使用此组件，禁止自行实现表格

### `StatCard`

- **路径**: `packages/ui/src/components/StatCard`
- **用途**: 统计数据卡片（数字 + 趋势 + 描述）

### `EmptyState`

- **路径**: `packages/ui/src/components/EmptyState`
- **用途**: 空数据占位（图标 + 标题 + 描述 + 操作按钮）

### `DetailCard`

- **路径**: `packages/ui/src/components/DetailCard`
- **用途**: 详情页的信息卡片（标题 + 键值对列表）

## 表单

### `FormField`

- **路径**: `packages/ui/src/components/FormField`
- **用途**: 表单字段容器（label + input + error message）
- **集成**: 与 react-hook-form 的 Controller 集成

### `SearchInput`

- **路径**: `packages/ui/src/components/SearchInput`
- **用途**: 搜索输入框（内置防抖、清除按钮、loading 状态）

### `DateRangePicker`

- **路径**: `packages/ui/src/components/DateRangePicker`
- **用途**: 日期范围选择器

### `FileUpload`

- **路径**: `packages/ui/src/components/FileUpload`
- **用途**: 文件上传（拖拽 + 点击，支持多文件、类型限制、大小限制）

## 反馈

### `ConfirmDialog`

- **路径**: `packages/ui/src/components/ConfirmDialog`
- **用途**: 确认对话框（标题 + 描述 + 确认/取消按钮）
- **注意**: 危险操作（删除等）必须使用此组件确认

### `Toast`

- **路径**: `packages/ui/src/components/Toast`
- **用途**: 轻量提示，通过 `toast.success()`/`toast.error()` 调用

### `FormError`

- **路径**: `packages/ui/src/components/FormError`
- **用途**: 表单字段错误信息展示

## 布局

### `PageHeader`

- **路径**: `packages/ui/src/components/PageHeader`
- **用途**: 页面标题栏（面包屑 + 标题 + 操作按钮区）

### `ProtectedRoute`

- **路径**: `packages/ui/src/components/ProtectedRoute`
- **用途**: 权限路由守卫
- **签名**: `<ProtectedRoute permission="orders:write">{children}</ProtectedRoute>`

### `NoAccess`

- **路径**: `packages/ui/src/components/NoAccess`
- **用途**: 无权限占位页面
