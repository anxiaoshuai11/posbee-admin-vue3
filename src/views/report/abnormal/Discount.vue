<template>
    <div class="abnormal-report">
        <!-- 按员工统计 -->
        <div class="default-card">
            <Title :title="$t('statisticsByEmployee')" />
            <AbnormalStatsTable
                v-if="employeeStats.length > 0"
                :columns="employeeColumns"
                :data="employeeStats"
                :show-total="true"
                :total-row="employeeTotalRow"
                :total-columns="employeeTotalColumns"
                @sort-change="handleEmployeeSortChange"
            />
            <div class="empty-table" v-else>
                <img src="@/assets/image/report/nodata.svg" alt="" />
                {{ $t('noMoreData') }}
            </div>
        </div>

        <!-- 按授权人统计 -->
        <div class="default-card">
            <Title :title="$t('statisticsByAuthorizer')" />
            <AbnormalStatsTable v-if="authorizerStats.length > 0" :columns="authorizerColumns" :data="authorizerStats" @sort-change="handleAuthorizerSortChange" />
            <div class="empty-table" v-else>
                <img src="@/assets/image/report/nodata.svg" alt="" />
                {{ $t('noMoreData') }}
            </div>
        </div>

        <!-- 列表 -->
        <div class="default-card">
            <Title :title="$t('discountList')" />
            <AbnormalListTable
                v-if="total > 0 || operationList.length > 0"
                :columns="listColumns"
                :data="operationList"
                :total="total"
                :pagination="pageVO"
                :show-total="false"
                :total-row="null"
                :total-columns="[]"
                @sort-change="handleListSortChange"
                @pagination-change="handlePaginationChange"
            />
            <div class="empty-table" v-else>
                <img src="@/assets/image/report/nodata.svg" alt="" />
                {{ $t('noMoreData') }}
            </div>
        </div>
    </div>
</template>

<script>
import { mapState } from 'vuex';
import AbnormalStatsTable from './components/AbnormalStatsTable.vue';
import AbnormalListTable from './components/AbnormalListTable.vue';
import { get_abnormal_operation_list, get_abnormal_operation_statistics_by_user } from '@/api/modules/report';
import Title from '@/views/report/sale/sale-report/components/common/Title.vue';

/**
 * 折扣报表组件
 * 显示折扣相关的异常操作统计和明细列表（包含单品折扣和整单折扣）
 */
export default {
    name: 'Discount',
    components: {
        AbnormalStatsTable,
        AbnormalListTable,
        Title
    },
    props: {
        searchParams: {
            type: Object,
            default: () => ({})
        },
        searchLoading: {
            type: Boolean,
            default: false
        }
    },
    data() {
        return {
            type: [2, 26], // 操作类型：2-单品折扣，26-整单折扣
            employeeColumns: [
                { key: 'userName', label: 'employee', fixed: true },
                { key: 'wholeOrderCount', label: 'wholeOrderDiscountOrder', sortable: true },
                { key: 'wholeOrderAmount', label: 'wholeOrderDiscountAmountTotal', sortable: true, type: 'price' },
                { key: 'singleItemCount', label: 'singleItemDiscountOrder', sortable: true },
                { key: 'singleItemAmount', label: 'singleItemDiscountAmountTotal', sortable: true, type: 'price' },
                { key: 'totalAmount', label: 'totalDiscountAmount', sortable: true, type: 'price' }
            ],
            // 员工统计合计行显示的列配置
            employeeTotalColumns: [
                { key: 'wholeOrderCount', label: 'wholeOrderDiscountOrder' },
                { key: 'wholeOrderAmount', label: 'wholeOrderDiscountAmountTotal', type: 'price' },
                { key: 'singleItemCount', label: 'singleItemDiscountOrder' },
                { key: 'singleItemAmount', label: 'singleItemDiscountAmountTotal', type: 'price' },
                { key: 'totalAmount', label: 'totalDiscountAmount', type: 'price' }
            ],
            authorizerColumns: [
                { key: 'authorizedUserName', label: 'authorizer', fixed: true },
                { key: 'wholeOrderCount', label: 'wholeOrderDiscountOrder', sortable: true },
                { key: 'wholeOrderAmount', label: 'wholeOrderDiscountAmountTotal', sortable: true, type: 'price' },
                { key: 'singleItemCount', label: 'singleItemDiscountOrder', sortable: true },
                { key: 'singleItemAmount', label: 'singleItemDiscountAmountTotal', sortable: true, type: 'price' },
                { key: 'totalAmount', label: 'totalDiscountAmount', sortable: true, type: 'price' }
            ],
            listColumnsConfig: [
                { key: 'orderNo', label: 'orderNumber', fixed: true, type: 'orderNo' },
                { key: 'diningStyleType', label: 'eatWay', type: 'diningStyle' },
                { key: 'orderTime', label: 'timeofOrder', sortable: true, type: 'time', width: 180 },
                { key: 'time', label: 'discountTime', sortable: true, type: 'time', width: 180 },
                { key: 'type', label: 'discountType', type: 'discountType' },
                {
                    key: 'remark',
                    label: 'discountReason',
                    formatter: function (row, column, value, $index) {
                        if (value && value.trim()) {
                            return value;
                        }
                        const discountPercent = row.discountPercent;
                        if (discountPercent) {
                            const percentValue = Number(discountPercent);
                            if (percentValue === -1) {
                                return '$' + (row.priceUpdated || 0) + ' OFF';
                            } else if (!isNaN(percentValue) && percentValue > 0) {
                                return discountPercent + '% OFF';
                            }
                        }
                        return '-';
                    }
                },
                { key: 'userName', label: 'operator' },
                { key: 'authorizedUserName', label: 'authorizer' },
                { key: 'priceUpdated', label: 'discountAmount', sortable: true, type: 'price' }
            ],
            pageVO: {
                pageNum: 1,
                pageSize: 25
            },
            orders: [],
            reasonGroupList: [],
            employeeStats: [],
            authorizerStats: [],
            operationList: [],
            total: 0,
            totalRow: null,
            isLoading: false, // 防止重复调用
            employeeTotalRow: null // 员工统计合计行数据
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        startTime() {
            if (this.searchParams?.datePicker?.length) {
                return Date.convertToTimeStringInTimezone({
                    timeString: this.searchParams.datePicker[0],
                    format: 'YYYY-MM-DD hh:mm:ss A'
                });
            }
            return null;
        },
        endTime() {
            if (this.searchParams?.datePicker?.length) {
                return Date.convertToTimeStringInTimezone({
                    timeString: this.searchParams.datePicker[1],
                    format: 'YYYY-MM-DD hh:mm:ss A'
                });
            }
            return null;
        },
        listColumns() {
            const t = this.$t;
            return this.listColumnsConfig.map((col) => {
                if (col.formatter && typeof col.formatter === 'function') {
                    const originalFormatter = col.formatter;
                    return {
                        ...col,
                        formatter: function (row, column, value, $index) {
                            return originalFormatter(row, column, value, $index, t);
                        }
                    };
                }
                return { ...col };
            });
        }
    },
    mounted() {
        // 只在 mounted 中调用一次，确保组件已挂载且 props 已传递
        this.$nextTick(() => {
            if (this.startTime && this.endTime) {
                this.fetchData();
            }
        });
    },
    methods: {
        async fetchData() {
            if (!this.startTime || !this.endTime) {
                return;
            }

            // 防止重复调用
            if (this.isLoading) {
                return;
            }
            this.isLoading = true;

            const filteredOrderWay = this.searchParams.orderWay.filter((v) => v);
            const filteredMealType = this.searchParams.mealType.filter((v) => v);

            const params = {
                merchantId: this.merchantDetail.merchantId,
                startTime: new Date(this.startTime).getTime(),
                endTime: new Date(this.endTime).getTime(),
                type: this.type,
                orderChannel: filteredOrderWay.length > 0 ? filteredOrderWay.join(',') : '',
                orderType: filteredMealType.length > 0 ? filteredMealType.join(',') : '',
                ...(this.searchParams.operatorId ? { userId: String(this.searchParams.operatorId) } : {}),
                ...(this.searchParams.authorizedUserId ? { authorizedUserId: String(this.searchParams.authorizedUserId) } : {}),
                pageVO: this.pageVO,
                orders: this.orders
            };

            try {
                // 获取列表数据
                const response = await get_abnormal_operation_list(params);
                if (response) {
                    const data = response.data || response;
                    this.operationList = data.page?.list || [];
                    this.total = data.page?.total || 0;
                }

                // 获取员工/授权人分组统计（使用 API 返回的数据，并通过 formatUserStatistics 处理）
                await this.fetchUserStatistics(params);
            } catch (error) {
                console.error('获取数据失败:', error);
            } finally {
                this.isLoading = false;
            }
        },
        async fetchUserStatistics(params) {
            try {
                const employeeParams = { ...params, userType: 1 };
                const authorizerParams = { ...params, userType: 2 };

                const [employeeResponse, authorizerResponse] = await Promise.all([
                    get_abnormal_operation_statistics_by_user(employeeParams),
                    get_abnormal_operation_statistics_by_user(authorizerParams)
                ]);

                if (employeeResponse) {
                    const employeeData = employeeResponse.data || employeeResponse;
                    const employeeList = Array.isArray(employeeData) ? employeeData : employeeData?.list || [];
                    this.employeeStats = this.formatUserStatistics(employeeList, 'employee');
                    // 计算员工统计合计行
                    this.calculateEmployeeTotal();
                }

                if (authorizerResponse) {
                    const authorizerData = authorizerResponse.data || authorizerResponse;
                    const authorizerList = Array.isArray(authorizerData) ? authorizerData : authorizerData?.list || [];
                    this.authorizerStats = this.formatUserStatistics(authorizerList, 'authorizer');
                }
            } catch (error) {
                console.error('获取用户统计失败:', error);
                // 如果接口调用失败，使用自定义统计逻辑
                this.calculateStats();
                // 计算员工统计合计行
                this.calculateEmployeeTotal();
            }
        },
        // 计算员工统计合计行
        calculateEmployeeTotal() {
            if (!this.employeeStats || this.employeeStats.length === 0) {
                this.employeeTotalRow = null;
                return;
            }
            this.employeeTotalRow = {
                wholeOrderCount: this.employeeStats.reduce((sum, item) => sum + (item.wholeOrderCount || 0), 0),
                wholeOrderAmount: this.employeeStats.reduce((sum, item) => sum + (item.wholeOrderAmount || 0), 0),
                singleItemCount: this.employeeStats.reduce((sum, item) => sum + (item.singleItemCount || 0), 0),
                singleItemAmount: this.employeeStats.reduce((sum, item) => sum + (item.singleItemAmount || 0), 0),
                totalAmount: this.employeeStats.reduce((sum, item) => sum + (item.totalAmount || 0), 0)
            };
        },
        // 格式化用户统计数据（处理折扣类型：区分整单折扣和单品折扣）
        formatUserStatistics(data, type) {
            return data.map((item) => {
                const result = {
                    [type === 'employee' ? 'userName' : 'authorizedUserName']: item.userName || '-',
                    orderCount: item.totalOrderCount || 0,
                    count: item.totalCount || 0,
                    amount: item.totalAmount || 0
                };

                // 折扣类型：从 typeOrderCountMap 和 typeAmountMap 中提取整单折扣和单品折扣数据
                // 整单折扣：type = 26
                // 单品折扣：type = 2
                result.wholeOrderCount = item.typeOrderCountMap?.['26'] || item.typeOrderCountMap?.[26] || 0;
                result.wholeOrderAmount = item.typeAmountMap?.['26'] || item.typeAmountMap?.[26] || 0;
                result.singleItemCount = item.typeOrderCountMap?.['2'] || item.typeOrderCountMap?.[2] || 0;
                result.singleItemAmount = item.typeAmountMap?.['2'] || item.typeAmountMap?.[2] || 0;
                // 折扣总额 = 整单折扣金额 + 单品折扣金额
                result.totalAmount = (result.wholeOrderAmount || 0) + (result.singleItemAmount || 0);

                return result;
            });
        },
        // 自定义统计计算函数（作为 API 调用失败时的备选方案）
        calculateStats() {
            const employeeMap = {};
            this.operationList.forEach((item) => {
                const key = item.userName || '-';
                if (!employeeMap[key]) {
                    employeeMap[key] = {
                        userName: key,
                        wholeOrderCount: 0,
                        wholeOrderAmount: 0,
                        singleItemCount: 0,
                        singleItemAmount: 0,
                        totalAmount: 0
                    };
                }
                if (item.type === 26) {
                    employeeMap[key].wholeOrderCount++;
                    employeeMap[key].wholeOrderAmount += parseFloat(item.priceUpdated || 0);
                } else if (item.type === 2) {
                    employeeMap[key].singleItemCount++;
                    employeeMap[key].singleItemAmount += parseFloat(item.priceUpdated || 0);
                }
                employeeMap[key].totalAmount += parseFloat(item.priceUpdated || 0);
            });
            this.employeeStats = Object.values(employeeMap).sort((a, b) => b.totalAmount - a.totalAmount);

            const authorizerMap = {};
            this.operationList.forEach((item) => {
                const key = item.authorizedUserName || '-';
                if (!authorizerMap[key]) {
                    authorizerMap[key] = {
                        authorizedUserName: key,
                        wholeOrderCount: 0,
                        wholeOrderAmount: 0,
                        singleItemCount: 0,
                        singleItemAmount: 0,
                        totalAmount: 0
                    };
                }
                if (item.type === 26) {
                    authorizerMap[key].wholeOrderCount++;
                    authorizerMap[key].wholeOrderAmount += parseFloat(item.priceUpdated || 0);
                } else if (item.type === 2) {
                    authorizerMap[key].singleItemCount++;
                    authorizerMap[key].singleItemAmount += parseFloat(item.priceUpdated || 0);
                }
                authorizerMap[key].totalAmount += parseFloat(item.priceUpdated || 0);
            });
            this.authorizerStats = Object.values(authorizerMap).sort((a, b) => b.totalAmount - a.totalAmount);
            // 计算员工统计合计行
            this.calculateEmployeeTotal();
        },
        handleSearch() {
            this.pageVO.pageNum = 1;
            this.orders = [];
            this.fetchData();
        },
        handleReset() {
            this.pageVO = {
                pageNum: 1,
                pageSize: 25
            };
            this.orders = [];
            this.$nextTick(() => {
                this.fetchData();
            });
        },
        handleEmployeeSortChange(column, order) {
            if (order) {
                this.employeeStats.sort((a, b) => {
                    const aVal = a[column] || 0;
                    const bVal = b[column] || 0;
                    return order === 'asc' ? aVal - bVal : bVal - aVal;
                });
            }
        },
        handleAuthorizerSortChange(column, order) {
            if (order) {
                this.authorizerStats.sort((a, b) => {
                    const aVal = a[column] || 0;
                    const bVal = b[column] || 0;
                    return order === 'asc' ? aVal - bVal : bVal - aVal;
                });
            }
        },
        handleListSortChange(column, order) {
            this.orders = order ? [{ column, asc: order === 'asc' }] : [];
            this.pageVO.pageNum = 1;
            this.fetchData();
        },
        handlePaginationChange(pagination) {
            this.pageVO = pagination;
            this.fetchData();
        },
        refresh() {
            this.pageVO.pageNum = 1;
            this.orders = [];
            this.reasonGroupList = [];
            this.employeeStats = [];
            this.authorizerStats = [];
            this.operationList = [];
            this.total = 0;
            this.totalRow = null;
            this.employeeTotalRow = null;
            this.fetchData();
        }
    }
};
</script>

<style lang="scss" scoped>
.abnormal-report {
    .default-card {
        padding: 1px 20px;
        margin: 10px 0;
    }
    .filter-search {
        padding: 0 !important;
    }
    .section-title {
        font-size: 16px;
        font-weight: 600;
        color: #333;
        margin-bottom: 16px;
        padding-bottom: 12px;
        border-bottom: 1px solid #f0f0f0;
    }

    .no-data {
        text-align: center;
        padding: 40px;
        color: #999;
    }
}
</style>
