<template>
    <div ref="wrapperRef" class="p-table-wrapper">
        <!-- 使用项目内的 p-table（Element UI 二次封装）渲染表格 -->
        <p-table
            ref="internalTable"
            :data="tableData"
            :row-key="rowKey"
            stripe
            :style="tableStyle"
            :height="scrollable ? scrollHeight : null"
            :show-summary="showFixedTotals && !!summaryRow"
            :summary-method="showFixedTotals ? summaryMethod : null"
            :sum-text="sumTextTranslated"
            @selection-change="handleSelectionChange"
            @sort-change="handleSortChange"
            @row-click="handleRowClick"
        >
            <!-- 可选的选择列 -->
            <p-table-column v-if="selectable" type="selection" width="48">
                <!-- 如果不希望表头展示全选复选框，可通过 showSelectAll 控制 -->
                <template v-if="!showSelectAll" slot="header">
                    <!-- 留空以隐藏表头复选框 -->
                </template>
            </p-table-column>

            <!-- 可选的索引列（#），位于选择列之前 -->
            <p-table-column v-if="showIndexColumn" type="index" :label="indexLabel" :width="indexWidth" class="p-table__column_index"></p-table-column>

            <!-- 动态渲染列；如果 col.key === 'num' 则渲染为索引列 -->
            <p-table-column
                v-for="col in columns"
                :key="col.key"
                :type="col.key === 'num' ? 'index' : null"
                :prop="col.key"
                :label="col.label"
                :fixed="col.fixed"
                :width="col.width"
                :sortable="col.sortable ? 'custom' : false"
            >
                <template slot-scope="scope">
                    <!--
                        渲染优先级（从高到低）：
                        1. 如果列配置提供了 `actions`（数组），渲染操作按钮并处理点击（优先）
                        2. 如果列配置提供了 `render`（function），调用并渲染其返回值（支持返回字符串/HTML/数字）
                        3. 外部命名插槽 `cell-<key>` 或 `cell(<key>)`
                        4. 默认直接展示后端字段值
                    -->
                    <div v-if="Array.isArray(col.actions)">
                        <div class="datatable-actions-cell">
                            <b-button
                                v-for="(act, ai) in col.actions"
                                :key="ai"
                                :variant="act.variant || 'link'"
                                :class="act.class || 'p-0'"
                                @click.stop="handleActionClick(act, scope.row, scope.$index)"
                            >
                                <template v-if="act.name === 'go-next'">
                                    <img :src="require('@/assets/image/common/icon_go-next.png')" alt="go" style="width: 32px; height: 32px; display: inline-block" />
                                </template>
                                <template v-else>
                                    {{ act.label }}
                                </template>
                            </b-button>
                        </div>
                    </div>
                    <div v-else-if="col.render">
                        <!-- render 函数应返回字符串/HTML 或普通值；这里使用 v-html 渲染字符串 HTML，非字符串会被强转为字符串展示 -->
                        <div v-html="renderCell(col, scope.row, scope.$index)"></div>
                    </div>
                    <div v-else>
                        <!-- 支持两种命名插槽格式：旧 b-table 风格和新通用风格 -->
                        <slot :name="`cell-${col.key}`" :item="scope.row" :index="scope.$index">
                            <slot :name="`cell(${col.key})`" :item="scope.row" :index="scope.$index">
                                {{ defaultCellText(scope.row, col.key) }}
                            </slot>
                        </slot>
                    </div>
                </template>
            </p-table-column>
        </p-table>

        <!-- 内置分页：使用项目现有的 Pagination 组件（可通过 showPagination 关闭） -->
        <Pagination v-if="showPagination" :tableData="tableData" :totalRows="total" @pagination="onPagination" />
    </div>
</template>

<script>
import { dealPrice } from '@/utils/calculate';

export default {
    name: 'DataTable',
    props: {
        // 列配置，形如 [{ key: 'username', label: '姓名' }, ...]
        columns: {
            type: Array,
            required: true
        },
        // 是否显示序号列（#）
        showIndexColumn: {
            type: Boolean,
            default: false
        },
        // 序号列标题，默认 '#'
        indexLabel: {
            type: String,
            default: '#'
        },
        // 序号列宽度
        indexWidth: {
            type: [String, Number],
            default: '48'
        },
        // 是否显示选择列（复选框）
        selectable: {
            type: Boolean,
            default: false
        },
        // 是否在表头展示全选复选框（仅当 selectable=true 时生效）
        showSelectAll: {
            type: Boolean,
            default: true
        },
        // fetchData(pageVO) => Promise<{ total, list }>
        fetchData: {
            type: Function,
            required: true
        },
        initialPageVO: {
            type: Object,
            default: () => ({ pageNum: 1, pageSize: 10 })
        },
        rowKey: {
            type: String,
            default: 'id'
        },
        // 是否启用表格内部滚动（vertical overflow）。false 时表格高度自适应，显示全部行
        scrollable: {
            type: Boolean,
            default: true
        },
        // 可配置滚动高度（例如 '60vh' 或 '400px'），仅在 scrollable=true 时生效
        scrollHeight: {
            type: String,
            default: '60vh'
        },
        // 是否显示分页控件（某些页面后端返回全部数据时希望隐藏分页）
        showPagination: {
            type: Boolean,
            default: true
        },
        // 使用后端/父组件提供的 summaryRow 显示底部汇总（优先）
        showFixedTotals: {
            type: Boolean,
            default: false
        },
        summaryRow: {
            type: Object,
            default: null
        },
        sumText: {
            type: String,
            default: 'Total'
        }
    },
    data() {
        return {
            tableData: [],
            total: 0,
            pageVO: { ...this.initialPageVO },
            isLoading: false,
            sortBy: '',
            sortDesc: false,
            // 当前已选中的行数据
            selectedRows: []
        };
    },
    mounted() {
        this.load();
        // 监听窗口大小变化，重新计算表格布局（解决打开 F12 时表格错位问题）
        this.handleResize = this.debounce(() => {
            this.$nextTick(() => this.doLayoutIfReady());
        }, 150);
        window.addEventListener('resize', this.handleResize);
        // 使用 ResizeObserver 监听容器尺寸变化（缩放浏览器、侧边栏折叠等），避免固定列错位
        this.$nextTick(() => this.observeWrapperResize());
        // 延迟再次执行 doLayout，解决「缩放后刷新」时首帧容器尺寸未稳定导致的错位
        this._layoutTimer = setTimeout(() => this.doLayoutIfReady(), 200);
    },
    beforeDestroy() {
        if (this.handleResize) {
            window.removeEventListener('resize', this.handleResize);
        }
        if (this._layoutTimer) {
            clearTimeout(this._layoutTimer);
        }
        if (this._loadLayoutTimer) {
            clearTimeout(this._loadLayoutTimer);
        }
        if (this._resizeObserver && this.$refs.wrapperRef) {
            this._resizeObserver.unobserve(this.$refs.wrapperRef);
        }
    },
    computed: {
        tableStyle() {
            if (this.scrollable) {
                // 仅由 el-table 内部滚动容器负责滚动，避免外层 overflow 导致 fixed 列错位
                return { width: '100%', height: this.scrollHeight };
            }
            return { width: '100%' };
        },
        // 翻译后的 sumText，如果未传入或为默认值 'Total'，则使用翻译
        sumTextTranslated() {
            if (!this.sumText || this.sumText === 'Total') {
                return this.$t('total');
            }
            return this.sumText;
        }
    },
    methods: {
        // 防抖函数，用于优化 resize 事件处理
        debounce(func, wait) {
            let timeout;
            return function executedFunction(...args) {
                const later = () => {
                    clearTimeout(timeout);
                    func(...args);
                };
                clearTimeout(timeout);
                timeout = setTimeout(later, wait);
            };
        },
        // 处理行选择变化，向父组件派发选中行数组
        handleSelectionChange(selectedRows) {
            // 更新内部已选中行缓存
            this.selectedRows = selectedRows || [];
            // 向外派发原始行数据数组（兼容之前的事件名）
            this.$emit('selection-change', this.selectedRows);
            // 同时派发仅包含 id 的简化事件，方便父组件直接使用
            const ids = this.selectedRows.map((r) => (r && r.userId) || (r && r.id));
            this.$emit('selection-ids', ids);
        },
        // 转发表格排序事件给父组件，payload: { prop, order }
        handleSortChange({ column, prop, order }) {
            this.$emit('sort-change', { prop, order });
        },
        // 处理行点击事件，转发给父组件
        handleRowClick(row, column, event) {
            // 排除汇总行（Total 行）
            if (row && row.isTotal) {
                return;
            }
            // 向外派发行点击事件，传递行数据和列信息
            this.$emit('row-click', { row, column, event });
        },
        // 如果列定义里有 render 函数，调用它并返回字符串（用于 v-html）
        renderCell(col, row, index) {
            try {
                const res = typeof col.render === 'function' ? col.render(row, index) : '';
                if (res === null || res === undefined) return '';
                if (typeof res === 'string') return res;
                if (typeof res === 'number' || typeof res === 'boolean') return String(res);
                // 如果返回对象（比如 vnode 或复杂对象），尝试转换为字符串（JSON）作为降级展示
                return typeof res === 'object' ? (res.toString ? res.toString() : JSON.stringify(res)) : String(res);
            } catch (err) {
                // render 函数出错则降级为空字符串，避免阻断表格渲染
                return '';
            }
        },
        // 处理 actions 列的按钮点击
        handleActionClick(action, row, index) {
            try {
                // 如果 action.handler 是函数，直接调用（支持箭头函数绑定父组件 this）
                if (typeof action.handler === 'function') {
                    action.handler(row, index);
                    return;
                }
            } catch (err) {}
            // 否则向外派发一个通用事件，父组件可监听 'action' 并根据 action.name 处理
            this.$emit('action', { name: action.name, action, row, index });
        },
        // 简单的默认单元格渲染：直接输出字段值
        // 如果列配置了 isMoney，则使用 dealPrice 格式化显示（加$符号）
        defaultCellText(item, key) {
            if (!item) return '';
            const col = this.columns.find((c) => c.key === key);
            const value = item[key];
            // 如果列配置了 isMoney 且值为数字，则格式化显示
            if (col && col.isMoney && (typeof value === 'number' || !isNaN(Number(value)))) {
                return dealPrice(Number(value || 0));
            }
            return value !== undefined && value !== null ? value : '';
        },
        onPagination(newPageVO) {
            this.pageVO = { ...newPageVO };
            this.load();
        },
        // 汇总方法：优先使用父组件/后端提供的 summaryRow；若无则回退到基于表格数据计算汇总
        summaryMethod(columns, data) {
            // 支持两种调用形态：
            // - (columnsArray, dataArray)
            // - (paramObject)，其中 paramObject.columns 为列数组，paramObject.data 为数据数组
            let cols = [];
            let dat = [];
            if (Array.isArray(columns)) {
                cols = columns;
                dat = Array.isArray(data) ? data : [];
            } else if (columns && Array.isArray(columns.columns)) {
                cols = columns.columns;
                dat = Array.isArray(columns.data) ? columns.data : [];
            }

            const summary = new Array(cols.length).fill('');
            // 若提供了 summaryRow，则优先使用
            if (this.summaryRow) {
                // 按列的 property（prop）映射 summaryRow 的字段值
                for (let i = 0; i < cols.length; i += 1) {
                    const col = cols[i];
                    const prop = col.property || col.prop || '';
                    if (prop && this.summaryRow[prop] !== undefined) {
                        summary[i] = this.summaryRow[prop];
                    }
                }
                // 确保在第一个非选择/非序号列显示合计文本（sumText 或 summaryRow.merchantName）
                let placed = false;
                for (let i = 0; i < cols.length; i += 1) {
                    const col = cols[i];
                    if (col.type === 'selection' || col.type === 'index') continue;
                    // 仅将空字符串/undefined/null 视为缺失，数值 0 仍然保留显示
                    if (summary[i] === '' || summary[i] === undefined || summary[i] === null) {
                        const label = this.summaryRow.merchantName !== undefined ? this.summaryRow.merchantName : this.sumTextTranslated;
                        summary[i] = label !== undefined && label !== null ? String(label) : '';
                    }
                    placed = true;
                    break;
                }
                if (!placed && cols.length) summary[0] = this.summaryRow.merchantName !== undefined ? this.summaryRow.merchantName : this.sumTextTranslated;

                return summary;
            }

            // 回退方案：按 element-ui 示例在表体数据上计算各列合计
            for (let i = 0; i < cols.length; i += 1) {
                const column = cols[i];
                if (i === 0) {
                    summary[i] = this.sumTextTranslated;
                    continue;
                }
                const prop = column.property || column.prop;
                const values = dat.map((item) => Number(item[prop]));
                if (!values.every((v) => Number.isNaN(v))) {
                    const s = values.reduce((prev, curr) => {
                        const num = Number(curr);
                        if (!Number.isNaN(num)) return prev + num;
                        return prev;
                    }, 0);
                    // 确保数值（包括 0）能正确显示，强制转为字符串
                    summary[i] = String(s);
                } else {
                    summary[i] = '';
                }
            }

            return summary;
        },

        // 供 resize/observer 调用的统一布局方法，避免固定列与可滚动列错位
        doLayoutIfReady() {
            this.$nextTick(() => {
                const table = this.$refs.internalTable;
                if (table && typeof table.doLayout === 'function') {
                    table.doLayout();
                }
            });
        },
        observeWrapperResize() {
            if (typeof ResizeObserver === 'undefined' || !this.$refs.wrapperRef) return;
            const debouncedLayout = this.debounce(() => this.doLayoutIfReady(), 100);
            this._resizeObserver = new ResizeObserver(debouncedLayout);
            this._resizeObserver.observe(this.$refs.wrapperRef);
        },
        // 加载数据并返回 Promise，供父组件链式使用
        load() {
            this.isLoading = true;
            return this.fetchData(this.pageVO)
                .then((res) => {
                    this.tableData = res.list || [];
                    this.total = res.total || (Array.isArray(res.list) ? res.list.length : 0);
                    this.isLoading = false;
                    // 数据更新后延迟执行 doLayout，等 DOM 与容器尺寸稳定再重算（解决刷新/缩放后错位）
                    this.$nextTick(() => {
                        this.doLayoutIfReady();
                        const t = setTimeout(() => {
                            this.doLayoutIfReady();
                        }, 150);
                        if (this._loadLayoutTimer) clearTimeout(this._loadLayoutTimer);
                        this._loadLayoutTimer = t;
                    });
                    return res;
                })
                .catch((err) => {
                    this.isLoading = false;
                    throw err;
                });
        },
        // 暴露给父组件的刷新方法，支持重置页码
        reload(pageNum) {
            if (pageNum) {
                this.pageVO.pageNum = pageNum;
            }
            return this.load();
        }
    },
    watch: {
        summaryRow() {
            this.$nextTick(() => {
                this.doLayoutIfReady();
                // trigger re-render
                this.tableData = Array.isArray(this.tableData) ? [...this.tableData] : this.tableData;
            });
        },
        tableData() {
            // 当表体数据到达时，强制重新布局以便 summary 与固定列对齐
            this.$nextTick(() => this.doLayoutIfReady());
        }
    }
};
</script>

<style lang="scss" scoped>
/* 可在此处添加表格的本地样式 */
/* 使选择列（复选框）在表头与表体垂直居中对齐 */
::v-depp .el-table-column--selection .cell {
    display: flex;
    align-items: center;
    justify-content: center;
    padding-top: 0;
    padding-bottom: 0;
}
.el-table-column--selection .cell .el-checkbox {
    margin: 0;
}
/* 更强优先级覆盖：移除选择列（header/body）左右 padding，使用嵌套 scss 便于维护 */
::v-depp {
    .p-table-wrapper {
        // 针对 header 的 selection 单元格
        [dir] .el-table th.p-table__cell.el-table-column--selection .cell,
        .el-table th.p-table__cell.el-table-column--selection .cell {
            padding-left: 0 !important;
            padding-right: 0 !important;
        }

        // 针对 body 的 selection 单元格
        [dir] .el-table td.el-table__cell.el-table-column--selection .cell,
        .el-table td.el-table__cell.el-table-column--selection .cell {
            padding-left: 0 !important;
            padding-right: 0 !important;
        }
    }
}
/* 操作列样式：使按钮水平排列、垂直居中，并统一间距 */
::v-depp .p-table-wrapper .datatable-actions-cell {
    display: flex !important;
    align-items: center !important;
    justify-content: flex-start !important;
    gap: 8px;
    flex-wrap: nowrap !important;
    white-space: nowrap !important;
}
/* 针对常见按钮渲染类做覆盖，确保按钮为行内布局且不撑满整行 */
::v-depp .p-table-wrapper .datatable-actions-cell > * {
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    padding: 0 !important;
    height: auto !important;
    line-height: 1 !important;
    white-space: nowrap !important;
}
::v-depp .p-table-wrapper .datatable-actions-cell .b-button,
::v-depp .p-table-wrapper .datatable-actions-cell button,
::v-depp .p-table-wrapper .datatable-actions-cell .btn,
::v-depp .p-table-wrapper .datatable-actions-cell .btn-link {
    display: inline-flex !important;
    padding: 0 4px !important;
    height: auto !important;
}
/* 覆盖常用工具类带来的左右 margin（例如 .ml-2/.mx-2），避免按钮被推移导致换行/错位 */
::v-depp .p-table-wrapper .datatable-actions-cell .ml-2,
::v-depp .p-table-wrapper .datatable-actions-cell .mx-2,
::v-depp .p-table-wrapper .datatable-actions-cell .ml-1,
::v-depp .p-table-wrapper .datatable-actions-cell .ml-3 {
    margin-left: 0 !important;
    margin-right: 0 !important;
}
/* 进一步覆盖 element-ui 在 th/td 上设置的左右内边距，确保选择列在所有主题/方向下都没有左右 padding */
::v-depp .p-table-wrapper [dir] .el-table th.p-table__cell.el-table-column--selection .cell,
::v-depp .p-table-wrapper .el-table th.p-table__cell.el-table-column--selection .cell,
::v-depp .p-table-wrapper [dir] .el-table td.el-table__cell.el-table-column--selection .cell,
::v-depp .p-table-wrapper .el-table td.el-table__cell.el-table-column--selection .cell {
    padding-left: 0 !important;
    padding-right: 0 !important;
}
/* 强力覆盖 Element UI 在 .el-table 上的伪元素（::before / ::after）绘制的分隔线。
   使用多重高优先级选择器并加 !important 来确保能覆盖 vendor 样式。
*/
::v-depp .p-table-wrapper [dir] .el-table::before,
::v-depp .p-table-wrapper [dir] .el-table--group::after,
::v-depp .p-table-wrapper [dir] .el-table--group::before,
::v-depp .p-table-wrapper .el-table::before,
::v-depp .p-table-wrapper .el-table--group::after,
::v-depp .p-table-wrapper .el-table--group::before {
    content: none !important;
    display: none !important;
    background: transparent !important;
    height: 0 !important;
    border: none !important;
    box-shadow: none !important;
    opacity: 0 !important;
    pointer-events: none !important;
}
/* 仅针对本组件包裹的表格：隐藏 element-ui 绘制的伪元素分隔线（优先级高） */
::v-depp .p-table-wrapper .el-table::before,
::v-depp .p-table-wrapper .el-table--group::after,
::v-depp .p-table-wrapper .el-table--group::before {
    display: none !important;
    content: none !important;
    background: transparent !important;
}

/* 为操作列按钮增加间距（直接选择器，scoped 下无需 deep） */
.p-table-wrapper .datatable-actions-cell > * + * {
    margin-left: 8px !important;
}
</style>

<style lang="scss">
/* 全局强制覆盖：移除选择列在各种主题/方向下的左右 padding，确保复选框垂直对齐 */
[dir] .el-table-column--selection .cell,
[dir='ltr'] .el-table-column--selection .cell,
[dir='rtl'] .el-table-column--selection .cell,
.el-table-column--selection .cell,
.el-table th.el-table__cell.el-table-column--selection .cell,
.el-table td.el-table__cell.el-table-column--selection .cell {
    padding-left: 10px !important;
    padding-right: 10px !important;
}

/* 精确覆盖 —— 仅针对表头的复选框 label，优先级更高以覆盖主题对 label 的通用 margin */
.p-table-wrapper .el-table__header-wrapper th.p-table__cell.el-table-column--selection .cell > label.el-checkbox,
.p-table-wrapper [dir] .el-table__header-wrapper th.p-table__cell.el-table-column--selection .cell > label.el-checkbox,
.p-table-wrapper .el-table__header-wrapper th .cell > label.el-checkbox {
    margin-bottom: 0 !important;
    display: inline-flex !important;
    align-items: center !important;
    height: auto !important;
    line-height: 1 !important;
}
</style>
