<template>
    <div class="stats-table">
        <p-table
            :data="data"
            @sort-change="handleSortChange"
            style="width: 100%"
            :header-cell-style="{ background: '#f5f5fa' }"
            :summary-method="showTotal ? getSummaries : null"
            :show-summary="showTotal"
        >
            <p-table-column
                v-for="col in columns"
                :key="col.key"
                :prop="col.key"
                :label="$t(col.label)"
                :width="col.width"
                :fixed="col.fixed ? 'left' : false"
                :sortable="col.sortable ? 'custom' : false"
                :column-key="col.sortable ? col.key : undefined"
            >
                <template slot="header" v-if="col.tooltip">
                    <span>{{ $t(col.label) }}</span>
                    <div :id="`tooltip-${instanceId}-${col.key}`" class="popover-icon ml-8"></div>
                    <b-popover :target="`tooltip-${instanceId}-${col.key}`" triggers="hover" placement="top">
                        <div>{{ $t(col.tooltip) }}</div>
                    </b-popover>
                </template>
                <template slot-scope="scope">
                    <template v-if="col.type === 'price'">
                        {{ Math.abs(scope.row[col.key] || 0) < 0.01 ? '$0.00' : scope.row[col.key] < 0 ? '-$' + Math.abs(scope.row[col.key]).toFixed(2) : '$' + (scope.row[col.key] || 0).toFixed(2) }}
                    </template>
                    <template v-else>
                        {{ scope.row[col.key] || '-' }}
                    </template>
                </template>
            </p-table-column>
        </p-table>
    </div>
</template>

<script>
import { dealPrice } from '@/utils/calculate';

export default {
    name: 'AbnormalStatsTable',
    props: {
        columns: {
            type: Array,
            required: true
        },
        data: {
            type: Array,
            default: () => []
        },
        showTotal: {
            type: Boolean,
            default: false
        },
        totalRow: {
            type: Object,
            default: null
        },
        totalColumns: {
            type: Array,
            default: () => []
        }
    },
    data() {
        return {
            currentSort: {
                column: null,
                order: null
            },
            instanceId: `stats-${Date.now()}-${Math.random().toString(36).substr(2, 9)}` // 唯一实例 ID
        };
    },
    methods: {
        handleSortChange({ column, prop, order }) {
            // 将 Element UI 的排序格式转换为自定义格式
            let sortOrder = null;
            if (order === 'ascending') {
                sortOrder = 'asc';
            } else if (order === 'descending') {
                sortOrder = 'desc';
            }
            this.currentSort = { column: prop, order: sortOrder };
            this.$emit('sort-change', prop, sortOrder);
        },
        getSummaries(param) {
            const { columns } = param;
            const sums = [];

            // 找到需要显示合计的列的索引
            const totalColumnKeys = this.totalColumns.map((col) => col.key);
            const totalColumnIndices = {};

            this.columns.forEach((col, index) => {
                if (totalColumnKeys.includes(col.key)) {
                    totalColumnIndices[col.key] = index;
                }
            });

            // 生成合计行数据
            this.columns.forEach((col, index) => {
                if (index === 0) {
                    // 第一列显示"合计"标签
                    sums[index] = this.$t('total');
                } else if (totalColumnIndices[col.key] !== undefined) {
                    // 需要显示合计的列
                    const totalCol = this.totalColumns.find((tc) => tc.key === col.key);
                    if (totalCol && this.totalRow) {
                        if (totalCol.type === 'price') {
                            const value = this.totalRow[col.key] || 0;
                            sums[index] = Math.abs(value) < 0.01 ? '$0.00' : value < 0 ? '-$' + Math.abs(value).toFixed(2) : '$' + value.toFixed(2);
                        } else {
                            sums[index] = this.totalRow[col.key] || '-';
                        }
                    } else {
                        sums[index] = '';
                    }
                } else {
                    // 不需要显示合计的列
                    sums[index] = '';
                }
            });

            return sums;
        },
        dealPrice
    }
};
</script>

<style lang="scss" scoped>
// p-table 的样式由 Element UI 处理，这里不需要额外的样式
</style>
