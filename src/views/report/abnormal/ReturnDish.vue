<template>
    <div class="abnormal-report">
        <!-- 按退单原因统计（仅整单退单） -->
        <!-- 退菜报表不需要退单原因统计 -->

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
            <Title :title="$t('returnDishList')" />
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
 * 退菜报表组件
 * 显示退菜相关的异常操作统计和明细列表
 */
export default {
    name: 'ReturnDish',
    components: {
        AbnormalStatsTable,
        AbnormalListTable,
        Title
    },
    props: {
        // 搜索参数，由父组件传入
        searchParams: {
            type: Object,
            default: () => ({})
        },
        // 搜索加载状态
        searchLoading: {
            type: Boolean,
            default: false
        }
    },
    data() {
        return {
            // 报表配置
            type: [1], // 操作类型：1-退菜
            // 合计行显示的列配置
            totalColumns: [
                { key: 'count', label: 'returnedDishQuantity' },
                { key: 'priceUpdated', label: 'returnDishAmount', type: 'price' }
            ],
            // 按员工统计的列配置
            employeeColumns: [
                { key: 'userName', label: 'employee', fixed: true },
                { key: 'orderCount', label: 'returnDishOrder', sortable: true },
                { key: 'count', label: 'returnedDishQuantity', sortable: true },
                { key: 'amount', label: 'returnDishAmount', sortable: true, type: 'price' }
            ],
            // 按授权人统计的列配置
            authorizerColumns: [
                { key: 'authorizedUserName', label: 'authorizer', fixed: true },
                { key: 'orderCount', label: 'returnDishOrder', sortable: true },
                { key: 'count', label: 'returnedDishQuantity', sortable: true },
                { key: 'amount', label: 'returnDishAmount', sortable: true, type: 'price' }
            ],
            // 列表列的配置
            listColumnsConfig: [
                { key: 'orderNo', label: 'orderNumber', fixed: true, type: 'orderNo' },
                { key: 'diningStyleType', label: 'eatWay', type: 'diningStyle' },
                { key: 'goodsName', label: 'mealName', render: 'goodsNameWithModifiers' },
                { key: 'count', label: 'returnedDishQuantity', sortable: true },
                { key: 'priceUpdated', label: 'returnDishAmount', sortable: true, type: 'price' },
                { key: 'time', label: 'returnDishTime', sortable: true, type: 'time' },
                { key: 'remark', label: 'returnReason' },
                { key: 'userName', label: 'operator' },
                { key: 'authorizedUserName', label: 'authorizer' }
            ],
            // 分页配置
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
        // 深拷贝列配置，确保 formatter 函数被正确传递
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

            // searchLoading 由父组件管理，这里不需要修改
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
                    // 使用列表接口返回的统计数据
                    this.totalRow = {
                        count: data.totalCountSum || 0,
                        priceUpdated: data.totalAmount || 0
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
