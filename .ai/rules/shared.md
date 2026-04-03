# 共享层规则

> 适用于 packages/shared 和 packages/ui 目录。

## packages/shared

- 此包是叶子包，**禁止依赖任何其他 workspace 包**
- 只包含：类型定义、工具函数、常量、校验 schema
- 所有导出必须有 JSDoc 注释说明用途
- 新增导出必须同步更新 `.ai/catalog/` 对应清单

## packages/ui

- 只可依赖 `packages/shared`，禁止依赖 apps/ 或 packages/db
- 组件必须是纯 UI 组件，禁止包含业务逻辑
- 每个组件必须有 Storybook story
- 组件 API 设计遵循组合优先原则（Composition over Configuration）
- 所有组件支持 className prop 用于样式覆盖

## packages/db

- 只可依赖 `packages/shared`
- 包含 Prisma schema、迁移文件、数据库工具函数
- 禁止在此包中放置业务逻辑
- seed 数据与测试工厂函数放在此包的 `test-utils/` 目录
