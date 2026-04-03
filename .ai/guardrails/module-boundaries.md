# 模块职责边界

## apps/web/src/ 目录职责

| 目录              | 职责              | 可以包含                                  | 禁止包含                      |
| ----------------- | ----------------- | ----------------------------------------- | ----------------------------- |
| `features/{name}/`| 业务功能模块       | 页面组件、业务组件、业务 hooks、路由、类型  | API 客户端定义、全局状态、通用 UI |
| `shared/`         | 跨 feature 共享   | 布局组件、通用业务组件、全局 store、常量    | 具体业务逻辑                   |
| `app/`            | 应用骨架          | 路由总表、Provider 嵌套、全局错误边界      | 业务组件、业务逻辑              |

## apps/api/src/modules/{name}/ 目录职责

| 文件                   | 职责         | 可以做                    | 禁止做                      |
| ---------------------- | ------------ | ------------------------- | --------------------------- |
| `{name}.controller.ts` | 路由处理     | 参数校验、调用 Service、格式化响应 | 业务逻辑、直接调用 Repository |
| `{name}.service.ts`    | 业务逻辑     | 调用 Repository、调用其他 Service | 直接操作 HTTP Request/Response |
| `{name}.repository.ts` | 数据访问     | Prisma 查询、数据转换      | 业务判断逻辑、HTTP 操作      |
| `{name}.schema.ts`     | 校验 schema  | zod schema 定义           | 业务逻辑、副作用              |
| `{name}.types.ts`      | 类型定义     | interface/type/enum 定义  | 运行时代码                   |

## 新增模块 Checklist

创建新模块时，确保包含以下文件：

- [ ] `{name}.controller.ts` — 路由注册和请求处理
- [ ] `{name}.service.ts` — 业务逻辑
- [ ] `{name}.repository.ts` — 数据访问
- [ ] `{name}.schema.ts` — 请求/响应 zod schema
- [ ] `{name}.types.ts` — 模块内部类型
- [ ] `__tests__/{name}.service.test.ts` — Service 层单元测试
- [ ] `__tests__/{name}.controller.test.ts` — Controller 层集成测试
