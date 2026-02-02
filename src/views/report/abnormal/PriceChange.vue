<template>
    <div class="abnormal-report">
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
            <Title :title="$t('priceChangeList')" />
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
import { get_abnormal_operation_list, get_abnormal_operation_statistics_by_user } from '@/api/modules/report';
import Title from '@/views/report/sale/sale-report/components/common/Title.vue';

/**
 * 改价报表组件
 * 显示改价相关的异常操作统计和明细列表
 */
export default {
    name: 'PriceChange',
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
            type: [3], // 操作类型：3-改价
            totalColumns: [
                { key: 'count', label: 'changedQuantity' },
                { key: 'priceDiff', label: 'priceDiff', type: 'price', tooltip: 'priceDiffTips' }
            ],
            employeeColumns: [
                { key: 'userName', label: 'employee', fixed: true },
                { key: 'orderCount', label: 'priceChangeOrder', sortable: true },
                { key: 'dishCount', label: 'priceChangedDishQuantity', sortable: true },
                { key: 'priceDiff', label: 'priceDiffTotal', sortable: true, type: 'price', tooltip: 'priceDiffTips' }
            ],
            authorizerColumns: [
                { key: 'authorizedUserName', label: 'authorizer', fixed: true },
                { key: 'orderCount', label: 'priceChangeOrder', sortable: true },
                { key: 'dishCount', label: 'priceChangedDishQuantity', sortable: true },
                { key: 'priceDiff', label: 'priceDiffTotal', sortable: true, type: 'price', tooltip: 'priceDiffTips' }
            ],
            listColumnsConfig: [
                { key: 'orderNo', label: 'orderNumber', fixed: true, type: 'orderNo', width: 100 },
                { key: 'diningStyleType', label: 'eatWay', type: 'diningStyle' },
                { key: 'goodsName', label: 'mealName', render: 'goodsNameWithModifiers', width: 300 },
                { key: 'count', label: 'changedQuantity', sortable: true },
                { key: 'pricePrevious', label: 'priceBeforeChange', sortable: true, type: 'price' },
                { key: 'priceUpdated', label: 'priceAfterChange', sortable: true, type: 'price' },
                {
                    key: 'priceDiff',
                    label: 'priceDiff',
                    sortable: true,
                    type: 'price',
                    tooltip: 'priceDiffTips',
                    formatter: function (row, column, value, $index) {
                        if (value < 0) {
                            return '-$' + Math.abs(value).toFixed(2);
                        }
                        return '$' + value.toFixed(2);
                    }
                },
                { key: 'time', label: 'changeTime', sortable: true, type: 'time', width: 200 },
                { key: 'userName', label: 'operator' },
                { key: 'authorizedUserName', label: 'authorizer' }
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
                // 获取列表数据（先获取列表数据，因为自定义统计函数需要使用）
                const response = await get_abnormal_operation_list(params);
                if (response) {
                    const data = response.data || response;
                    this.operationList = data.page?.list || [];
                    this.total = data.page?.total || 0;

                    // 使用自定义合计行计算函数
                    const totalPriceDiff = this.operationList.reduce((sum, item) => {
                        return sum + (parseFloat(item.priceDiff) || 0);
                    }, 0);
                    this.totalRow = {
                        count: data.totalCountSum || 0,
                        priceDiff: totalPriceDiff
                    };
                }

                // 获取员工/授权人分组统计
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
                // API 调用失败时，使用本地计算作为 fallback
                this.calculateStats();
            }
        },
        formatUserStatistics(data, type) {
            return data.map((item) => {
                return {
                    [type === 'employee' ? 'userName' : 'authorizedUserName']: item.userName || '-',
                    orderCount: item.totalOrderCount || 0,
                    dishCount: item.totalDishCount || item.totalCount || 0,
                    priceDiff: item.totalAmount || 0
                };
            });
        },
        // 自定义统计计算函数：按员工和授权人统计改价数据
        calculateStats() {
            const employeeMap = {};
            const dishMap = {};
            this.operationList.forEach((item) => {
                const key = item.userName || '-';
                const dishKey = `${item.orderNo}_${item.mealId}_${item.skuName || ''}`;
                if (!employeeMap[key]) {
                    employeeMap[key] = {
                        userName: key,
                        orderCount: 0,
                        dishCount: 0,
                        priceDiff: 0,
                        orders: new Set()
                    };
                }
                employeeMap[key].orders.add(item.orderNo);
                if (!dishMap[dishKey]) {
                    dishMap[dishKey] = true;
                    employeeMap[key].dishCount++;
                }
                employeeMap[key].priceDiff += parseFloat(item.priceDiff || 0);
            });
            this.employeeStats = Object.values(employeeMap)
                .map((item) => ({
                    userName: item.userName,
                    orderCount: item.orders.size,
                    dishCount: item.dishCount,
                    priceDiff: item.priceDiff
                }))
                .sort((a, b) => b.priceDiff - a.priceDiff);

            const authorizerMap = {};
            const authorizerDishMap = {};
            this.operationList.forEach((item) => {
                const key = item.authorizedUserName || '-';
                const dishKey = `${item.orderNo}_${item.mealId}_${item.skuName || ''}`;
                if (!authorizerMap[key]) {
                    authorizerMap[key] = {
                        authorizedUserName: key,
                        orderCount: 0,
                        dishCount: 0,
                        priceDiff: 0,
                        orders: new Set()
                    };
                }
                authorizerMap[key].orders.add(item.orderNo);
                if (!authorizerDishMap[dishKey]) {
                    authorizerDishMap[dishKey] = true;
                    authorizerMap[key].dishCount++;
                }
                authorizerMap[key].priceDiff += parseFloat(item.priceDiff || 0);
            });
            this.authorizerStats = Object.values(authorizerMap)
                .map((item) => ({
                    authorizedUserName: item.authorizedUserName,
                    orderCount: item.orders.size,
                    dishCount: item.dishCount,
                    priceDiff: item.priceDiff
                }))
                .sort((a, b) => b.priceDiff - a.priceDiff);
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
