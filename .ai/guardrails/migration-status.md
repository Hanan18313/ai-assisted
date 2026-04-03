# 迁移进度追踪

## #redux-to-zustand — Redux → Zustand 迁移

- **进度**: 70%（18/26 个 store 已迁移）
- **负责人**: 张三
- **截止日期**: 2026-05-15

### 已迁移（使用 Zustand 模式）

- ✅ authStore → `src/shared/stores/auth.store.ts`
- ✅ themeStore → `src/shared/stores/theme.store.ts`
- ✅ orderFilterStore → `src/features/orders/stores/order-filter.store.ts`
- ✅ cartStore → `src/features/cart/stores/cart.store.ts`
- ✅ sidebarStore → `src/shared/stores/sidebar.store.ts`
- ✅ 其余 13 个已完成

### 待迁移（仍用 Redux，新代码不要依赖这些）

- ⏳ notificationStore — 计划 Sprint 14
- ⏳ dashboardLayoutStore — 计划 Sprint 14
- ⏳ reportConfigStore — 计划 Sprint 15
- ⏳ importWizardStore — 计划 Sprint 15
- ⏳ batchOperationStore — 计划 Sprint 16
- ⏳ 其余 3 个待计划

### AI 操作指南

- **新功能**: 必须使用 Zustand，参考已迁移 store 的模式
- **修改已迁移模块**: 直接使用 Zustand 版本
- **修改待迁移模块**: 维持 Redux 现状，不要部分迁移（会造成混合状态）

### Zustand Store 模板

```typescript
import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

interface XxxState {
  items: Item[];
  isLoading: boolean;
  setItems: (items: Item[]) => void;
  reset: () => void;
}

export const useXxxStore = create<XxxState>()(
  devtools(
    (set) => ({
      items: [],
      isLoading: false,
      setItems: (items) => set({ items }, false, 'setItems'),
      reset: () => set({ items: [], isLoading: false }, false, 'reset'),
    }),
    { name: 'xxx-store' }
  )
);
```

---

## #api-pagination — 分页接口标准化

- **进度**: 40%
- **负责人**: 李四
- **截止日期**: 2026-06-01

### 说明

统一所有列表接口的分页参数和响应格式。旧接口使用 `offset/limit`，新标准使用 `page/pageSize`。

### AI 操作指南

- **新接口**: 使用 `page/pageSize` 格式
- **修改旧接口**: 如涉及分页，顺便迁移到新格式
