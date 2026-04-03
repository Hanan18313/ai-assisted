# ADR-001: 状态管理策略

- **状态**: 已采纳
- **日期**: 2025-11-15
- **决策者**: 架构组

## 背景

项目早期使用 Redux Toolkit 管理所有状态，出现以下问题：

1. 服务端缓存与客户端状态混在同一个 store，代码量膨胀
2. 数据同步逻辑（轮询、失效重取）全部手写，bug 频发
3. 新成员上手成本高，boilerplate 代码多

## 决策

采用三层状态管理策略：

| 状态类型              | 工具              | 示例                          |
| --------------------- | ----------------- | ----------------------------- |
| 服务端状态（API 数据） | TanStack Query v5 | 商品列表、订单详情、用户信息   |
| 客户端全局状态         | Zustand v4        | 主题设置、侧边栏折叠          |
| 表单状态              | react-hook-form v7 | 创建订单表单                  |
| 局部 UI 状态          | useState/useReducer | Modal 开关、Tab 切换          |

## 约束

- **禁止** 在新代码中使用 Redux
- **禁止** 用 TanStack Query 管理纯客户端状态
- **禁止** 用 Zustand 缓存 API 响应数据
- **禁止** 用 useEffect + useState 实现数据获取

## 迁移计划

见 guardrails/migration-status.md #redux-to-zustand
