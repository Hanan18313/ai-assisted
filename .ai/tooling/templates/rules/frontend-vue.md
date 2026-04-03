# 前端规则 (Vue)

> 继承 global.md 全局规则。以下为前端特有约定。

## 组件规范

- 使用 `<script setup lang="ts">` 语法
- Props 使用 `defineProps<T>()` 泛型声明
- Emits 使用 `defineEmits<T>()` 泛型声明
- 组件文件使用 PascalCase 命名：`OrderList.vue`

```vue
<script setup lang="ts">
interface Props {
  status?: OrderStatus;
}

const props = defineProps<Props>();
const emit = defineEmits<{
  select: [order: Order];
}>();
</script>
```

## 样式

- 使用 `<style scoped>` 避免样式泄漏
- 优先使用 Tailwind CSS utility classes
- 组件库样式覆盖通过 class prop 传入
- 颜色只允许使用设计系统 token

## 路由

- 路由定义在各 feature 目录的 `routes.ts` 中
- 使用 Vue Router 的类型化路由
- 路由路径使用 kebab-case

## 数据获取

- 使用 VueQuery (TanStack Query for Vue) 或组合式函数
- 禁止在 `onMounted` 中直接调用 API + ref 模式
- 查询 key 使用工厂函数

## 状态管理

- 服务端状态 → VueQuery
- 客户端全局状态 → Pinia
- 表单状态 → VeeValidate + zod
- 局部 UI 状态 → ref/reactive
