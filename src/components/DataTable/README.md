DataTable 组件

此目录包含通用的 `DataTable` Vue 单文件组件，封装了项目中基于 Element UI / p-table 的表格展示与常用行为。

主要功能
- 列配置驱动渲染（columns 配置支持 label/prop/width/sortable/render/actions 等）
- 内置选择列（selection）与自定义渲染插槽支持
- 支持分页回调、排序事件转发、以及行选择事件

使用方法
- 导入：`import DataTable from '@/components/DataTable/DataTable.vue'`
- 常见 props：
  - `columns` (Array, required) 列配置数组，项示例：
    `{ key: 'username', label: '姓名', sortable: true, width: '200px' }`
  - `fetchData` (Function, required) 加载数据的函数，接收 pageVO 并返回 Promise<{ total, list }>
  - `selectable` (Boolean) 是否显示选择列
  - `rowKey` (String) 行 key 字段名称，默认 `id`
  - `scrollable`/`scrollHeight` 支持表格内部滚动区域

事件
- `selection-change` (rows[]) - 选中行数组
- `selection-ids` (ids[]) - 仅包含 id 的选中值数组
- `sort-change` ({ prop, order }) - 排序变化（order 为 'ascending'|'descending'|null）
- `action` ({ name, action, row, index }) - 操作列按钮的通用事件（如果 action.handler 不是函数）

插槽
- `cell-<key>` 或 `cell(<key>)`：自定义单元格渲染插槽

样式与注意事项
- 组件使用 scoped 样式；若需覆盖第三方库（Element UI）的深层样式，请使用 deep / 项目兼容写法（需参考项目构建对 deep 的要求）。
- 操作列样式在组件内已做兼容性处理（按钮间距、inline 布局等），如果需要全局调整请在上层样式中覆盖。

示例
```vue
<DataTable
  :columns="tableColumns"
  :fetchData="fetchCustomerList"
  :selectable="true"
  row-key="userId"
  @selection-change="onSelectionChange"
  @sort-change="onTableSortChange"
/>
```

注意（从父组件触发刷新）
- 如果父组件在外部（例如在新增/编辑后）需要刷新表格数据，**优先调用 DataTable 的 `reload(pageNum)` 方法**（通过 `ref` 获取组件实例）。这样组件会负责调用传入的 `fetchData` 并更新内部状态（`tableData` / `total` / 选中行等）。
- 示例（页面层 `UsersList.vue` 的用法）：
```js
// 优先调用 DataTable.reload(1) 以让组件内部正确刷新与更新状态
if (this.$refs.refDataTable && this.$refs.refDataTable.reload) {
  this.$refs.refDataTable.reload(1);
} else {
  // 兼容回退：直接调用页面层的 fetchCustomerList
  this.fetchCustomerList(this.queryParams.pageVO);
}
```

使用方法示例可参考：`src/views/apps/user/users-list/UsersList.vue`
