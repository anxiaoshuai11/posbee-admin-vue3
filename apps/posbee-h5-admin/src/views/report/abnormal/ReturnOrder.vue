<template>
    <div class="abnormal-report">
        <!-- 按退单原因统计（仅整单退单） -->
        <div class="default-card" v-if="showReasonGroup">
            <Title :title="$t('statisticsByReturnReason')" />
            <AbnormalStatsTable v-if="reasonGroupList.length > 0" :columns="reasonGroupColumns" :data="reasonGroupList" @sort-change="handleReasonGroupSortChange" />
            <div class="empty-table" v-else>
                <img src="@/assets/image/report/nodata.svg" alt="" />
                {{ $t('noMoreData') }}
            </div>
        </div>

        <!-- 按员工统计 -->
        <div class="default-card">
            <Title :title="$t('statisticsByEmployee')" />
            <AbnormalStatsTable v-if="employeeStats.length > 0" :columns="employeeColumns" :data="employeeStats" @sort-change="handleEmployeeSortChange" />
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
            <Title :title="$t('returnOrderList')" />
            <AbnormalListTable
                v-if="total > 0 || operationList.length > 0"
                :columns="listColumns"
                :data="operationList"
                :total="total"
                :pagination="pageVO"
                :show-total="true"
                :total-row="totalRow"
                :total-columns="totalColumns"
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
import { get_abnormal_operation_list, get_abnormal_refund_reason_group, get_abnormal_operation_statistics_by_user } from '@/api/modules/report';
import Title from '@/views/report/sale/sale-report/components/common/Title.vue';

/**
 * 整单退单报表组件
 * 显示整单退单相关的异常操作统计和明细列表
 */
export default {
    name: 'ReturnOrder',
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
            type: [21], // 操作类型：21-整单退单
            showReasonGroup: true, // 是否显示按退单原因统计（整单退单需要）
            totalColumns: [
                { key: 'count', label: 'returnedDishQuantity' },
                { key: 'priceUpdated', label: 'returnOrderAmount', type: 'price' }
            ],
            reasonGroupColumns: [
                { key: 'reason', label: 'returnReason', fixed: true },
                { key: 'refundCount', label: 'returnOrderQuantity', sortable: true },
                { key: 'dishCount', label: 'returnedDishQuantity', sortable: true },
                { key: 'refundAmount', label: 'returnOrderAmount', sortable: true, type: 'price' }
            ],
            employeeColumns: [
                { key: 'userName', label: 'employee', fixed: true },
                { key: 'orderCount', label: 'returnOrderQuantity', sortable: true },
                { key: 'count', label: 'returnedDishQuantity', sortable: true },
                { key: 'amount', label: 'returnOrderAmount', sortable: true, type: 'price' }
            ],
            authorizerColumns: [
                { key: 'authorizedUserName', label: 'authorizer', fixed: true },
                { key: 'orderCount', label: 'returnOrderQuantity', sortable: true },
                { key: 'count', label: 'returnedDishQuantity', sortable: true },
                { key: 'amount', label: 'returnOrderAmount', sortable: true, type: 'price' }
            ],
            listColumnsConfig: [
                { key: 'orderNo', label: 'orderNumber', fixed: true, type: 'orderNo' },
                { key: 'diningStyleType', label: 'eatWay', type: 'diningStyle' },
                { key: 'orderTime', label: 'timeofOrder', sortable: true, type: 'time' },
                { key: 'time', label: 'returnOrderTime', sortable: true, type: 'time' },
                { key: 'userName', label: 'operator' },
                { key: 'authorizedUserName', label: 'authorizer' },
                { key: 'remark', label: 'returnReason' },
                { key: 'count', label: 'returnedDishQuantity', sortable: true },
                { key: 'priceUpdated', label: 'returnOrderAmount', sortable: true, type: 'price' }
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
            isLoading: false // 防止重复调用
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
                // 获取退单原因统计
                if (this.showReasonGroup) {
                    const reasonData = await get_abnormal_refund_reason_group(params);
                    if (reasonData) {
                        this.reasonGroupList = reasonData || [];
                    }
                } else {
                    this.reasonGroupList = [];
                }

                // 获取列表数据
                const response = await get_abnormal_operation_list(params);
                if (response) {
                    const data = response.data || response;
                    this.operationList = data.page?.list || [];
                    this.total = data.page?.total || 0;
                    this.totalRow = {
                        count: data.totalCountSum || 0,
                        priceUpdated: data.totalAmount || 0
                    };
                }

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
                }

                if (authorizerResponse) {
                    const authorizerData = authorizerResponse.data || authorizerResponse;
                    const authorizerList = Array.isArray(authorizerData) ? authorizerData : authorizerData?.list || [];
                    this.authorizerStats = this.formatUserStatistics(authorizerList, 'authorizer');
                }
            } catch (error) {
                console.error('获取用户统计失败:', error);
                this.calculateStats();
            }
        },
        formatUserStatistics(data, type) {
            return data.map((item) => {
                return {
                    [type === 'employee' ? 'userName' : 'authorizedUserName']: item.userName || '-',
                    orderCount: item.totalOrderCount || 0,
                    count: item.totalCount || 0,
                    amount: item.totalAmount || 0
                };
            });
        },
        calculateStats() {
            const employeeMap = {};
            this.operationList.forEach((item) => {
                const key = item.userName || '-';
                if (!employeeMap[key]) {
                    employeeMap[key] = {
                        userName: key,
                        orderCount: 0,
                        count: 0,
                        amount: 0
                    };
                }
                employeeMap[key].orderCount++;
                employeeMap[key].count += parseInt(item.count || 0);
                employeeMap[key].amount += parseFloat(item.priceUpdated || 0);
            });
            this.employeeStats = Object.values(employeeMap).sort((a, b) => b.amount - a.amount);

            const authorizerMap = {};
            this.operationList.forEach((item) => {
                const key = item.authorizedUserName || '-';
                if (!authorizerMap[key]) {
                    authorizerMap[key] = {
                        authorizedUserName: key,
                        orderCount: 0,
                        count: 0,
                        amount: 0
                    };
                }
                authorizerMap[key].orderCount++;
                authorizerMap[key].count += parseInt(item.count || 0);
                authorizerMap[key].amount += parseFloat(item.priceUpdated || 0);
            });
            this.authorizerStats = Object.values(authorizerMap).sort((a, b) => b.amount - a.amount);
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
        handleReasonGroupSortChange(column, order) {
            if (order) {
                this.reasonGroupList.sort((a, b) => {
                    const aVal = a[column] || 0;
                    const bVal = b[column] || 0;
                    return order === 'asc' ? aVal - bVal : bVal - aVal;
                });
            }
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
