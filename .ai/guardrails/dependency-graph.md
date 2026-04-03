# 依赖方向约束

> AI 生成代码时必须遵守以下依赖方向。违反将被 CI 阻断。

## 包级依赖规则（严格单向）

```
apps/web ──→ packages/ui ──→ packages/shared
    │                              ↑
    └──────────────────────────────┘
apps/api ──→ packages/db ──→ packages/shared
    │                              ↑
    └──────────────────────────────┘
```

### 规则明细

| 源                | 可依赖                        | 禁止依赖                          |
| ----------------- | ----------------------------- | --------------------------------- |
| packages/shared   | 无（叶子包）                   | apps/*, packages/ui, packages/db  |
| packages/ui       | packages/shared               | apps/*, packages/db               |
| packages/db       | packages/shared               | apps/*, packages/ui               |
| apps/web          | packages/shared, packages/ui  | packages/db, apps/api             |
| apps/api          | packages/shared, packages/db  | packages/ui, apps/web             |

## 前端 Feature 模块间依赖规则

```
features/orders ──✗──→ features/products  （禁止直接 import）
         │                    │
         └───→ shared/ ←──────┘             （通过 shared 层通信）
```

Feature 之间**禁止直接 import**，必须通过以下方式通信：

1. **共享类型/常量** → 放在 `src/shared/` 目录
2. **跨模块数据** → 通过 URL 参数或 Zustand 全局 store
3. **共享组件** → 提升到 `packages/ui` 或 `src/shared/components/`

## 后端模块间依赖规则

- 模块间通过 Service 层接口通信，禁止直接 import 其他模块的 Repository
- 共享类型通过 packages/shared 传递
- 事件驱动的跨模块通信使用内部事件总线

## AI 生成代码前的检查清单

当你要 import 一个模块时，请确认：

1. 该 import 是否符合上述依赖方向？
2. 是否在 import 另一个 feature 的内部文件？（→ 违规）
3. 是否在 packages/shared 中 import 了 apps/ 下的文件？（→ 违规）
4. 是否在 apps/web 中 import 了 packages/db？（→ 违规）
