QueryForm 组件

此目录包含通用的 `QueryForm` Vue 单文件组件，用于在页面顶部快速构建查询表单并统一处理查询/重置逻辑。

主要功能
- 根据传入的 `fields` 配置动态渲染表单字段（支持 input/select/date-range/number-range 等）
- 自动维护内部表单状态并通过 `search` 事件将当前值回传给父组件
- 提供重置方法并触发 `reset` 事件

使用方法
- 导入：`import QueryForm from '@/components/QueryForm/QueryForm.vue'`
- 常见 props：
  - `fields` (Array) 字段配置数组，每项示例：
    `{ key: 'info', label: '顾客信息', type: 'input' }`
  - `initialValues` (Object) 可选初始值对象，用于保持上次查询条件或编辑场景初始化

事件
- `search` (formState) - 当用户点击查询或以编程方式触发 onSearch 时派发当前表单值
- `reset` - 当用户点击重置后派发

插槽
- 支持 `field-<key>` 命名插槽以便为某个字段提供自定义渲染

样式与注意事项
- 组件样式为 scoped，可通过外部类名覆盖布局或样式（例如按钮间距、输入宽度等）

示例
```vue
<QueryForm :fields="queryFields" @search="onSearch" @reset="onReset" />
```

注意：部分下拉的 `options` 为异步加载，建议在父组件（例如 `computed`）中定义 `queryFields` 或在 `options` 加载完成后再传入 `initialValues`。

使用方法示例可参考：`src/views/apps/user/users-list/UsersList.vue`

新增字段类型说明
- **tag-select**：以 tag 形式展示已选项的多选下拉，内部使用 `PSelect`（QFPSelect）封装，支持 `multiple` 与 `collapseTags`。字段配置示例：
  ```js
  { key: 'orderWay', label: '点餐渠道', type: 'tag-select', options: orderWayList, multiple: true, collapseTags: true }
  ```
  在查询结果中，`formState.orderWay` 将是一个数组（多选），QueryForm 会把它通过 `search` 事件回传给父组件。

默认值说明
- 如果你希望某个字段在表单加载时默认被选中或有初始值，可以在字段配置里使用 `default` 字段，或通过 `QueryForm` 的 `initialValues` prop 统一传入初始值。
  - 示例：要让 `tag-select` 的默认项为 “全部”（其 value 为空字符串），可以写：
    ```js
    { key: 'orderWayTest', label: '点餐渠道（测试）', type: 'tag-select', options: orderWayList, multiple: true, default: [''] }
    ```
  - 或者在父组件中：
    ```vue
    <QueryForm :fields="queryFields" :initialValues="{ orderWayTest: [''] }" />
    ```
  - 对于普通单选 `select`，默认值可以是字符串 `''` 或某个 option 的 value；对于多选 `tag-select`，默认值应为数组（例如 `['']` 表示默认选中 value 为空的“全部”选项）。


