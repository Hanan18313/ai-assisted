# 技术栈约束

## 禁止引入的技术

| 技术               | 替代方案                       | 禁止原因                           | ADR   |
| ------------------ | ------------------------------ | ---------------------------------- | ----- |
| axios              | 内置 api-client (基于 fetch)   | 减少包体积，fetch 已满足需求        | ADR-003 |
| moment.js          | date-fns                       | 不支持 tree-shaking，包体积 300KB+ | -     |
| lodash (完整包)    | lodash-es 按需导入             | 完整包 70KB+                       | -     |
| styled-components  | Tailwind CSS                   | 避免运行时 CSS-in-JS 开销          | -     |
| class-validator    | zod                            | 依赖装饰器和 reflect-metadata      | -     |
| Redux (新代码)     | Zustand / TanStack Query       | 迁移中，新代码禁用                 | ADR-001 |
| express            | fastify                        | 已选型 Fastify                     | ADR-004 |
| mongoose           | prisma                         | 数据库为 PostgreSQL                | -     |
| react-spring       | framer-motion                  | 统一动画库                         | -     |
| react-transition-group | framer-motion              | 同上                               | -     |

## 版本锁定

| 技术          | 版本     | 说明                              |
| ------------- | -------- | --------------------------------- |
| React         | 18.x     | 暂不升级 19，等生态成熟            |
| TypeScript    | 5.3+     | 使用 5.3 新特性需注明             |
| Node.js       | 20 LTS   | 生产环境版本                      |
| pnpm          | 9.x      | 包管理器                          |

## CSS 约束

- z-index 只允许使用预定义层级变量（见 packages/ui/src/styles/z-index.ts）
- 动画统一使用 framer-motion
- 颜色只允许使用设计系统 token（见 packages/ui/tailwind.config.ts 中的 extend.colors）
- 禁止 `!important`（覆盖第三方库样式除外，需注释说明原因）

## 运行时约束

- 前端 bundle size 预算：首屏 JS < 200KB（gzipped），总体 < 500KB
- API 响应时间预算：P95 < 500ms，P99 < 1000ms
- 单次数据库查询耗时预算：< 100ms，复杂报表查询 < 5s
