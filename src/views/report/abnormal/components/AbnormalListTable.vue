<template>
    <div class="list-table">
        <div class="table-header">
            <div class="pagination-info">
                <el-select v-model="localPagination.pageSize" @change="handlePageSizeChange" style="width: 120px">
                    <el-option :label="`25 ${$t('itemsPerPage')}`" :value="25"></el-option>
                    <el-option :label="`50 ${$t('itemsPerPage')}`" :value="50"></el-option>
                    <el-option :label="`100 ${$t('itemsPerPage')}`" :value="100"></el-option>
                </el-select>
            </div>
            <div class="total-info">
                {{ langReplace($t('currentItems'), [(localPagination.pageNum - 1) * localPagination.pageSize + 1, Math.min(localPagination.pageNum * localPagination.pageSize, total), total]) }}
            </div>
        </div>

        <p-table
            :data="data"
            :summary-method="showTotal ? getSummaries : null"
            :show-summary="showTotal"
            @sort-change="handleSortChange"
            style="width: 100%"
            :header-cell-style="{ background: '#f5f5fa' }"
        >
            <p-table-column
                v-for="col in columns"
                :key="col.key"
                :prop="col.type === 'orderNo' || col.formatter || col.type === 'diningStyle' ? undefined : col.key"
                :label="$t(col.label)"
                :width="col.width"
                :fixed="col.fixed ? 'left' : false"
                :sortable="col.sortable ? 'custom' : false"
                :column-key="col.sortable ? col.key : undefined"
                :formatter="col.formatter"
            >
                <template slot="header" v-if="col.tooltip">
                    <span>{{ $t(col.label) }}</span>
                    <div :id="`tooltip-${instanceId}-${col.key}`" class="popover-icon ml-8"></div>
                    <b-popover :target="`tooltip-${instanceId}-${col.key}`" triggers="hover" placement="top">
                        <div>{{ $t(col.tooltip) }}</div>
                    </b-popover>
                </template>
                <template slot-scope="scope">
                    <span v-if="col.render === 'goodsNameWithModifiers'">
                        <div class="goods-name-cell">
                            <div class="goods-name">
                                <div>
                                    {{ scope.row.goodsName || '-' }}
                                    <span v-if="scope.row.skuName">({{ scope.row.skuName }})</span>
                                </div>
                                <div v-if="scope.row.menuName || scope.row.groupName" :id="`references-tip-${scope.$index}`" class="popover-icon ml-8" style="flex-shrink: 0"></div>
                                <b-popover v-if="scope.row.menuName || scope.row.groupName" :target="`references-tip-${scope.$index}`" triggers="hover" placement="right">
                                    <div class="menu-group-info">
                                        <div class="title">{{ $t('menu') }} / {{ $t('group') }}:</div>
                                        <div v-if="scope.row.menuName" class="info-item">
                                            <span class="label">{{ $t('menu') }}:</span>
                                            <span class="value">{{ scope.row.menuName }}</span>
                                        </div>
                                        <div v-if="scope.row.groupName" class="info-item">
                                            <span class="label">{{ $t('group') }}:</span>
                                            <span class="value">{{ scope.row.groupName }}</span>
                                        </div>
                                    </div>
                                </b-popover>
                            </div>
                            <div class="modifiers" v-if="scope.row.modifierList && scope.row.modifierList.length > 0">
                                <div v-for="(mod, idx) in scope.row.modifierList" :key="idx" class="modifier-item">
                                    <div class="modifier-name">+ {{ mod.name }}</div>
                                    <div v-if="mod.specialRequirementList && mod.specialRequirementList.length > 0" class="special-requirements">
                                        <div v-for="(req, reqIdx) in mod.specialRequirementList" :key="reqIdx" class="special-requirement-item">+ {{ req.name }}</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </span>
                    <span v-else-if="col.type === 'price'">
                        {{ Math.abs(scope.row[col.key] || 0) < 0.01 ? '$0.00' : scope.row[col.key] < 0 ? '-$' + Math.abs(scope.row[col.key]).toFixed(2) : '$' + (scope.row[col.key] || 0).toFixed(2) }}
                    </span>
                    <span v-else-if="col.type === 'time'">
                        {{ formatTime(scope.row[col.key], col.key === 'orderTime') }}
                    </span>
                    <span v-else-if="col.type === 'orderNo'">{{ scope.row[col.key] ? `#${scope.row[col.key]}` : '-' }}</span>
                    <span v-else-if="col.type === 'diningStyle'">
                        {{ getDiningStyleName(scope.row[col.key]) }}
                    </span>
                    <span v-else-if="col.type === 'discountType'">{{ getDiscountType(scope.row[col.key]) }}</span>
                    <span v-else-if="col.formatter">
                        {{ col.formatter(scope.row, col, scope.row[col.key], scope.$index) }}
                    </span>
                    <span v-else>
                        {{ scope.row[col.key] || '-' }}
                    </span>
                </template>
            </p-table-column>
        </p-table>

        <div class="table-pagination" v-if="total > 0">
            <el-pagination
                @size-change="handlePageSizeChange"
                @current-change="handleCurrentChange"
                :current-page.sync="localPagination.pageNum"
                :page-sizes="[25, 50, 100]"
                :page-size.sync="localPagination.pageSize"
                layout="prev, pager, next"
                :total="total"
            ></el-pagination>
        </div>
    </div>
</template>

<script>
import { mapState } from 'vuex';
import { dealPrice } from '@/utils/calculate';
import { intlDateTimeFormat } from '@/utils/time';
import { langReplace } from '@/utils/tools';
import { get_dining_style_list } from '@/api/modules/report';

export default {
    name: 'AbnormalListTable',
    props: {
        columns: {
            type: Array,
            required: true
        },
        data: {
            type: Array,
            default: () => []
        },
        total: {
            type: Number,
            default: 0
        },
        pagination: {
            type: Object,
            default: () => ({ pageNum: 1, pageSize: 25 })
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
    computed: {
        ...mapState('user', ['merchantDetail', 'userInfo'])
    },
    data() {
        return {
            localPagination: { ...this.pagination },
            currentSort: {
                column: null,
                order: null
            },
            diningStyleList: [], // 就餐方式列表
            instanceId: `list-${Date.now()}-${Math.random().toString(36).substr(2, 9)}` // 唯一实例 ID
        };
    },
    created() {
        // 获取就餐方式列表
        this.getDiningStyleList();
    },
    watch: {
        pagination: {
            handler(newVal) {
                this.localPagination = { ...newVal };
            },
            deep: true
        },
        columns: {
            handler(newVal) {
                // 检查 formatter 是否存在
                newVal?.forEach((col, idx) => {
                    if (col.key === 'type' || col.key === 'remark') {
                        console.log(`Column ${idx} (${col.key}):`, {
                            hasFormatter: typeof col.formatter === 'function',
                            formatter: col.formatter
                        });
                    }
                });
            },
            immediate: true
        }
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
        handlePageSizeChange(size) {
            this.localPagination.pageSize = size;
            this.localPagination.pageNum = 1;
            this.$emit('pagination-change', { ...this.localPagination });
        },
        handleCurrentChange(page) {
            this.localPagination.pageNum = page;
            this.$emit('pagination-change', { ...this.localPagination });
        },
        formatTime(timestamp, isOrderTime = false) {
            if (!timestamp) return '-';
            // orderTime 可能是字符串格式的日期时间，需要转换为时间戳
            if (isOrderTime && typeof timestamp === 'string') {
                const date = new Date(timestamp);
                if (!isNaN(date.getTime())) {
                    timestamp = date.getTime();
                }
            }
            // 如果已经是数字，直接使用；如果是字符串，尝试转换
            if (typeof timestamp === 'string') {
                const numTimestamp = parseInt(timestamp);
                if (!isNaN(numTimestamp)) {
                    timestamp = numTimestamp;
                } else {
                    const date = new Date(timestamp);
                    if (!isNaN(date.getTime())) {
                        timestamp = date.getTime();
                    }
                }
            }
            return intlDateTimeFormat({ timestamp, format: 'MM/DD/YYYY hh:mm A' });
        },
        // 获取就餐方式列表
        getDiningStyleList() {
            const merchantId = this.merchantDetail?.merchantId || this.userInfo?.merchantId;
            if (!merchantId) {
                return;
            }
            get_dining_style_list({
                merchantId: merchantId
            })
                .then((res) => {
                    const data = res?.data || res || [];
                    // 将接口返回的数据格式转换为映射对象 { id: name }
                    this.diningStyleList = data.map((item) => ({
                        id: item.id,
                        name: item.name
                    }));
                })
                .catch(() => {
                    // 如果接口调用失败，使用默认映射
                    this.diningStyleList = [];
                });
        },
        getDiningStyleName(type) {
            if (!type) {
                return '-';
            }
            // 从接口获取的就餐方式列表中查找
            const diningStyle = this.diningStyleList.find((item) => item.id === type);
            if (diningStyle && diningStyle.name) {
                return diningStyle.name;
            }
            // 如果接口数据未加载或找不到，使用默认映射作为备选
            const diningStyleMap = {
                1: 'dineIn',
                2: 'takeaway',
                3: 'selfPickup',
                4: 'driveThru'
            };
            const label = diningStyleMap[type];
            return label ? this.$t(label) : '-';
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
                    if (totalCol) {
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
        getDiscountType(value) {
            // 1-退菜，2-菜品折扣，3-改价，21-整单退单，24-订单免单，25-订单取消免单，26-订单整单折扣
            if (value === 1) return this.$t('returnDish');
            if (value === 2) return this.$t('singleItemDiscountOrder');
            if (value === 3) return this.$t('priceAdjustment');
            if (value === 21) return this.$t('fullOrderRefund');
            if (value === 24) return this.$t('freeOrder');
            if (value === 25) return this.$t('orderCancelFree');
            if (value === 26) return this.$t('wholeOrderDiscountOrder');
            return '--';
        },
        dealPrice
    }
};
</script>

<style lang="scss" scoped>
.menu-group-info {
    padding: 4px 0;
    .title {
        font-size: 15px;
        color: #999;
        margin-bottom: 5px;
    }
    .info-item {
        margin-bottom: 2px;
        font-size: 14px;
        &:last-child {
            margin-bottom: 0;
        }
        .label {
            color: #333;
            margin-right: 4px;
        }

        .value {
            color: #695aff;
            font-weight: 500;
        }
    }
}
.list-table {
    .table-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 16px;
        padding: 0 4px;
        width: 100%;
        .total-info {
            font-size: 14px;
            color: #666;
        }
    }

    .goods-name-cell {
        .goods-name {
            font-weight: 500;
            margin-bottom: 4px;
            display: flex;
        }

        .modifiers {
            .modifier-item {
                font-size: 12px;
                color: #999;
                margin-top: 2px;

                .modifier-name {
                    margin-bottom: 2px;
                }

                .special-requirements {
                    margin-left: 8px;

                    .special-requirement-item {
                        font-size: 11px;
                        color: #aaa;
                        margin-top: 1px;
                    }
                }
            }
        }
    }

    .table-pagination {
        margin-top: 16px;
        display: flex;
        justify-content: flex-end;
    }
}
</style>
