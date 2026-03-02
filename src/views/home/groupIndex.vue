<template>
    <div>
        <!-- 顶部 header 区（复用已有的 vertical navbar 右侧区域） -->
        <div class="group-navbar">
            <div class="group-navbar-left">
                <!-- 左侧：与 VerticalNavMenu 相同写法展示主题 logo -->
                <b-img v-if="appLogoImage" :src="appLogoImage" alt="appLogo" class="group-logo-icon" />
                <!-- 左侧放置商户切换，右侧放置语言和用户下拉 -->
                <merchant-toggle />
            </div>
            <div class="group-navbar-right">
                <locale />
                <user-dropdown :show-account="false" />
            </div>
        </div>

        <!-- 页面主体内容：集团首页报表 -->
        <div class="group-content">
            <div class="group-panel">
                <div class="group-panel-card">
                    <el-row type="flex" justify="space-between" align="middle" class="group-panel-header mb-0">
                        <!-- 左侧：标题 + 日期 -->
                        <el-col :xs="24" :sm="24" :md="16" :lg="18" class="mb-1 mb-md-0">
                            <div class="d-flex align-items-center flex-wrap">
                                <LineTitle :title="`${$t('storeList')} (${totalCount})`" class="mb-0 mr-2" />
                                <div class="text-muted" style="font-size: 12px; white-space: nowrap">{{ $t('today') }} {{ startTimeStr }} ~ {{ endTimeStr }}</div>
                            </div>
                        </el-col>

                        <!-- 右侧：搜索框 -->
                        <el-col :xs="24" :sm="24" :md="8" :lg="6" class="text-md-right">
                            <div class="d-flex align-items-center justify-content-md-end justify-content-start mt-1 mt-md-0">
                                <div class="ml-md-8 d-flex align-items-center">
                                    <b-form-input
                                        id="search-input"
                                        ref="searchInput"
                                        class="mr-0"
                                        style="width: 200px; max-width: 100%"
                                        v-model="searchKeyword"
                                        :placeholder="$t('search')"
                                        @keyup.enter="onEnterSearch"
                                        @blur="onBlurSearch"
                                    />
                                </div>
                            </div>
                        </el-col>
                    </el-row>

                    <!-- table -->
                    <div class="group-panel-table mb-0 mt-2" style="background: #ffffff; border-radius: 6px; border: 1px solid #f0f0f0" v-loading="loading">
                        <DataTable
                            ref="dataTable"
                            :fetchData="fetchData"
                            :columns="detailedColumns"
                            :scrollable="true"
                            :scrollHeight="'74vh'"
                            :showPagination="false"
                            :showFixedTotals="!!summaryRow"
                            :summaryRow="summaryRow"
                            :sumText="$t('total')"
                            @sort-change="handleSortChange"
                            @row-click="onRowClick"
                        >
                            <template #cell-merchantName="{ item }">
                                <div v-if="item && item.isTotal" class="merchant-name font-weight-bolder">
                                    {{ item.merchantName }}
                                </div>
                                <div v-else class="merchant-name" :title="item.merchantName" style="display: block; max-height: 56px; overflow: hidden; line-height: 18px; word-break: break-word">
                                    <div class="merchant-location" style="color: #8a8f98; font-size: 12px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">
                                        <span v-if="item.city">{{ item.city }}</span>
                                        <span v-if="item.city && item.state">/</span>
                                        <span v-if="item.state">{{ item.state }}</span>
                                    </div>
                                    <div
                                        class="merchant-title"
                                        style="
                                            font-weight: 500;
                                            overflow: hidden;
                                            text-overflow: ellipsis;
                                            display: -webkit-box;
                                            -webkit-line-clamp: 2;
                                            -webkit-box-orient: vertical;
                                            white-space: normal;
                                            line-height: 18px;
                                        "
                                    >
                                        {{ item.merchantName }}
                                    </div>
                                </div>
                            </template>
                        </DataTable>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import Locale from '@/@core/layouts/components/app-navbar/components/Locale.vue';
import MerchantToggle from '@/@core/layouts/components/app-navbar/components/MerchantToggle.vue';
import UserDropdown from '@/@core/layouts/components/app-navbar/components/UserDropdown.vue';
import LineTitle from '@/components/LineTitle/LineTitle.vue';
import { BImg } from 'bootstrap-vue';
import { dealPrice } from '@/utils/calculate';
import { $themeConfig } from '@themeConfig';
import { localTimeFormat } from '@/utils/time';
import { set_last_merchant, get_merchant_detail } from '@/api/modules/merchant';

export default {
    name: 'GroupIndex',
    components: {
        Locale,
        MerchantToggle,
        UserDropdown,
        LineTitle,
        BImg
        // DataTable 将在下面延迟导入以避免循环依赖
    },
    data() {
        return {
            appLogoImage: ($themeConfig && $themeConfig.app && $themeConfig.app.appLogoImage) || '',
            // UI 状态
            searchKeyword: '',
            totalCount: 0,
            reportList: [],
            totals: {},
            loading: false, // 加载状态
            // 从后端返回的汇总行，优先显示在表格底部（summary）
            summaryRow: null,
            // 如果时间范围尚未准备好，延迟请求标志
            pendingLoad: false,
            // 默认时间窗口（当前设备本地时区的“今日”）
            startTimeStr: '',
            endTimeStr: '',
            // DataTable 列配置 (只保留明细列)
            detailedColumns: [
                { key: 'merchantName', label: this.$t('report.location'), width: '260', fixed: 'left' },
                { key: 'netSalesFee', label: this.$t('report.netSales'), sortable: true, isMoney: true, width: '120' },
                { key: 'orderDiscountNum', label: this.$t('report.discounts'), sortable: true, width: '120' },
                { key: 'orderDiscountAmount', label: this.$t('report.discountsAmount'), sortable: true, isMoney: true, width: '180' },
                { key: 'refundAmount', label: this.$t('report.refundAmount'), sortable: true, isMoney: true, width: '160' },
                { key: 'totalAmount', label: this.$t('report.grossSales'), sortable: true, isMoney: true, width: '130' },
                { key: 'totalOrderNum', label: this.$t('report.orders'), sortable: true, width: '100' },
                { key: 'avgOrderAmount', label: this.$t('report.avgOrder'), sortable: true, isMoney: true, width: '120' },
                { key: 'validOrders', label: this.$t('report.checks'), sortable: true, width: '120' },
                { key: 'avgValidOrderAmount', label: this.$t('report.avgCheck'), sortable: true, isMoney: true, width: '120' },
                { key: 'validGuests', label: this.$t('report.guests'), sortable: true, width: '100' },
                { key: 'avgGuests', label: this.$t('report.avgGuest'), sortable: true, isMoney: true, width: '120' },
                { key: 'laborCost', label: this.$t('report.laborCost'), sortable: true, isMoney: true, width: '120' },
                // 操作列：右侧跳转按钮（跳转到 home 并切换到对应门店）
                {
                    key: 'actions',
                    label: '',
                    fixed: 'right',
                    width: '64',
                    actions: [
                        {
                            name: 'go-next',
                            variant: 'link',
                            handler: (row) => {
                                // 使用箭头函数捕获组件实例的 this
                                // 实际跳转逻辑在组件 methods 中实现
                                try {
                                    // `this` 指向组件实例 因为 data() 在组件上下文中运行，但处理程序稍后执行，箭头捕获词法 this，调用方法执行导航
                                    // eslint-disable-next-line no-undef
                                    this.goToMerchantHomeForRow(row);
                                } catch (e) {}
                            }
                        }
                    ]
                }
            ],
            // 客户端排序状态
            currentSort: { prop: '', order: '' },
            // 回车搜索后会主动触发 blur，这一轮 blur 不再重复查询
            skipBlurSearchOnce: false
        };
    },
    computed: {},
    watch: {
        // 当时间参数都准备好并且之前因为时间缺失延迟过加载，则触发加载
        startTimeStr(newVal) {
            if (newVal && this.endTimeStr && this.pendingLoad) {
                this.pendingLoad = false;
                this.loadReport();
            }
        },
        endTimeStr(newVal) {
            if (newVal && this.startTimeStr && this.pendingLoad) {
                this.pendingLoad = false;
                this.loadReport();
            }
        }
    },
    created() {
        // 延迟注册 DataTable 组件以避免循环依赖
        // eslint-disable-next-line global-require
        const DataTable = require('@/components/DataTable/DataTable.vue').default;
        this.$options.components.DataTable = DataTable;
    },
    mounted() {
        // 如果当前没有店铺时区信息，先尝试获取 merchant detail（保证 initTimeRange 能正确生成今日时间范围）
        const merDetail = this.$store.state.user.merchantDetail || {};
        const userInfo = this.$store.state.user.userInfo || {};
        const merchantId = merDetail.merchantId || userInfo.merchantId;
        if (!merDetail.timeZoneName && merchantId) {
            // 异步拉取详情后再初始化时间与加载报表
            get_merchant_detail({ merchantId })
                .then((res) => {
                    if (res) this.$store.commit('user/SET_MERCHANT_DETAIL', res);
                })
                .catch(() => {})
                .finally(() => {
                    this.initTimeRange();
                    this.loadReport();
                });
        } else {
            this.initTimeRange();
            this.loadReport();
        }
        // 监听窗口大小变化，重新计算表格布局（解决打开 F12 / 缩放后表格错位问题）
        this.handleResize = this.debounce(() => {
            this.$nextTick(() => {
                if (this.$refs.dataTable && typeof this.$refs.dataTable.doLayoutIfReady === 'function') {
                    this.$refs.dataTable.doLayoutIfReady();
                }
            });
        }, 150);
        window.addEventListener('resize', this.handleResize);
    },
    beforeDestroy() {
        // 清理 resize 监听器
        if (this.handleResize) {
            window.removeEventListener('resize', this.handleResize);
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
        async loadReport() {
            // 如果时间参数尚未准备好，延迟请求（避免后端报错）
            if (!this.startTimeStr || !this.endTimeStr) {
                this.pendingLoad = true;
                return;
            }
            // 开始加载
            this.loading = true;
            // 根据后端 API 构建请求参数
            const { startTimeStr, endTimeStr, searchKeyword } = this;
            const payload = {
                startTimeStr,
                endTimeStr
            };
            if (searchKeyword) payload.keyword = searchKeyword;

            // 调用接口
            const { report_home_page } = await Promise.resolve(require('@/api/modules/report'));
            try {
                const res = await report_home_page(payload);
                // 接口可能返回 { total, data: { list: [] , ...totals } }、{ data: { list } } 或直接返回数组等多种结构
                let list = [];
                let total = 0;
                if (res) {
                    if (res.total) total = res.total;
                    if (res.data && Array.isArray(res.data.list)) list = res.data.list;
                    else if (Array.isArray(res.list)) list = res.list;
                    else if (Array.isArray(res)) list = res;

                    // 如果后端在 data 层返回了 totals 字段（或直接在 data 上返回汇总字段），优先使用后端返回的汇总值
                    if (res.data) {
                        const d = res.data;
                        this.totals = {
                            netSalesFee: Number(d.netSalesFee || 0),
                            orderDiscountNum: Number(d.orderDiscountNum || 0),
                            orderDiscountAmount: Number(d.orderDiscountAmount || 0),
                            refundAmount: Number(d.refundAmount || 0),
                            totalAmount: Number(d.totalAmount || 0),
                            totalOrderNum: Number(d.totalOrderNum || 0),
                            avgOrderAmount: Number(d.avgOrderAmount || 0),
                            avgValidOrderAmount: Number(d.avgValidOrderAmount || 0),
                            avgGuests: Number(d.avgGuests || 0),
                            validOrders: Number(d.validOrders || 0),
                            validGuests: Number(d.validGuests || 0),
                            laborCost: Number(d.laborCost || 0)
                        };
                        // 直接使用后端返回的汇总字段构造 summaryRow（无需客户端再次计算）
                        this.summaryRow = {
                            merchantName: this.$t('total'),
                            netSalesFee: this.formatMoney(Number(d.netSalesFee || 0)),
                            orderDiscountNum: Number(d.orderDiscountNum || 0),
                            orderDiscountAmount: this.formatMoney(Number(d.orderDiscountAmount || 0)),
                            refundAmount: this.formatMoney(Number(d.refundAmount || 0)),
                            totalAmount: this.formatMoney(Number(d.totalAmount || 0)),
                            totalOrderNum: Number(d.totalOrderNum || 0),
                            avgOrderAmount: this.formatMoney(Number(d.avgOrderAmount || 0)),
                            validOrders: Number(d.validOrders || 0),
                            avgValidOrderAmount: this.formatMoney(Number(d.avgValidOrderAmount || 0)),
                            validGuests: Number(d.validGuests || 0),
                            avgGuests: this.formatMoney(Number(d.avgGuests || 0)),
                            laborCost: this.formatMoney(Number(d.laborCost || 0))
                        };
                    } else {
                        // 若后端未返回汇总，则使用前端计算的汇总
                        this.reportList = list || [];
                        this.totalCount = total || (this.reportList ? this.reportList.length : 0);
                        this.computeTotals();
                    }
                }

                // 无论 totals 来源如何，保证 reportList / totalCount 被设置
                this.reportList = list || [];
                this.totalCount = total || (this.reportList ? this.reportList.length : 0);
                // 若后端没有返回 summaryRow，则基于前端计算的 totals 构造 summaryRow 以显示
                if (!this.summaryRow) {
                    this.summaryRow = {
                        merchantName: this.$t('total'),
                        netSalesFee: this.formatMoney(this.totals.netSalesFee || 0),
                        orderDiscountNum: this.totals.orderDiscountNum || 0,
                        orderDiscountAmount: this.formatMoney(this.totals.orderDiscountAmount || 0),
                        refundAmount: this.formatMoney(this.totals.refundAmount || 0),
                        totalAmount: this.formatMoney(this.totals.totalAmount || 0),
                        totalOrderNum: this.totals.totalOrderNum || 0,
                        avgOrderAmount: this.formatMoney(this.totals.avgOrderAmount || 0),
                        validOrders: this.totals.validOrders || 0,
                        avgValidOrderAmount: this.formatMoney(this.totals.avgValidOrderAmount || 0),
                        validGuests: this.totals.validGuests || 0,
                        avgGuests: this.formatMoney(this.totals.avgGuests || 0),
                        laborCost: this.formatMoney(this.totals.laborCost || 0)
                    };
                }
                // 应用客户端默认排序
                this.applyDefaultSort();
                // 如果 DataTable 已渲染，触发其重新加载以展示最新数据
                this.$nextTick(() => {
                    if (this.$refs.dataTable && this.$refs.dataTable.reload) {
                        this.$refs.dataTable.reload();
                    }
                });
            } catch (err) {
                console.error('loadReport err', err);
            } finally {
                // 结束加载
                this.loading = false;
            }
        },
        computeTotals() {
            const totals = {
                netSalesFee: 0,
                orderDiscountAmount: 0,
                refundAmount: 0,
                totalAmount: 0,
                totalOrderNum: 0,
                validOrders: 0,
                validGuests: 0,
                laborCost: 0
            };
            (this.reportList || []).forEach((row) => {
                totals.netSalesFee += Number(row.netSalesFee || 0);
                totals.orderDiscountAmount += Number(row.orderDiscountAmount || 0);
                totals.refundAmount += Number(row.refundAmount || 0);
                totals.totalAmount += Number(row.totalAmount || 0);
                totals.totalOrderNum += Number(row.totalOrderNum || 0);
                totals.validOrders += Number(row.validOrders || 0);
                totals.validGuests += Number(row.validGuests || 0);
                totals.laborCost += Number(row.laborCost || 0);
            });
            this.totals = totals;
        },
        // 初始化并设置今日时间范围（使用当前设备本地时区）
        initTimeRange() {
            try {
                const now = new Date();
                const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0).getTime();
                const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999).getTime();
                this.startTimeStr = localTimeFormat(start, 'YYYY/MM/DD hh:mm:ss A');
                this.endTimeStr = localTimeFormat(end, 'YYYY/MM/DD hh:mm:ss A');
            } catch (e) {
                const now = Date.now();
                this.startTimeStr = localTimeFormat(now, 'YYYY/MM/DD hh:mm:ss A') || '';
                this.endTimeStr = localTimeFormat(now, 'YYYY/MM/DD hh:mm:ss A') || '';
            }
        },
        applyDefaultSort() {
            // 明细模式：默认按净销售额降序
            this.reportList.sort((a, b) => Number(b.netSalesFee || 0) - Number(a.netSalesFee || 0));
        },

        onSearch() {
            this.loadReport();
        },
        onEnterSearch() {
            this.skipBlurSearchOnce = true;
            this.onSearch();
            this.$nextTick(() => {
                if (this.$refs.searchInput && typeof this.$refs.searchInput.blur === 'function') {
                    this.$refs.searchInput.blur();
                    return;
                }
                if (document && document.activeElement && typeof document.activeElement.blur === 'function') {
                    document.activeElement.blur();
                }
            });
        },
        onBlurSearch() {
            if (this.skipBlurSearchOnce) {
                this.skipBlurSearchOnce = false;
                return;
            }
            this.onSearch();
        },
        handleSortChange({ prop, order }) {
            // order 可能为 'ascending' / 'descending' 等；在客户端进行排序
            if (!prop) return;
            const dir = order === 'ascending' ? 1 : -1;
            this.reportList.sort((a, b) => {
                const va = a[prop];
                const vb = b[prop];
                // 电话号码按数字排序
                if (prop === 'storePhone') {
                    const na = String(va || '').replace(/\D/g, '') || '0';
                    const nb = String(vb || '').replace(/\D/g, '') || '0';
                    return (Number(na) - Number(nb)) * dir;
                }
                // 数值字段按数值比较
                if (!isNaN(Number(va)) && !isNaN(Number(vb))) {
                    return (Number(va) - Number(vb)) * dir;
                }
                // 回退方案：对字符串使用 localeCompare
                return String(va || '').localeCompare(String(vb || '')) * dir;
            });
            this.$refs.dataTable && this.$refs.dataTable.reload && this.$refs.dataTable.reload();
        },
        // DataTable fetchData 适配器
        fetchData() {
            // 返回 Promise，结构为 { list, total }，并在末尾附加一行 totals（用于在表格末尾显示总计）
            const list = Array.isArray(this.reportList) ? [...this.reportList] : [];
            // 不再把 totals 推入 list；使用 summaryRow（来自后端或前端计算）在底部显示汇总
            return Promise.resolve({ list, total: this.totalCount });
        },
        formatMoney(amount) {
            return dealPrice(Number(amount || 0));
        },
        // 跳转到首页并切换到指定门店（设置 last merchant 并更新 vuex，然后路由到 home）
        async goToMerchantHomeForRow(row) {
            if (!row) return;
            const merchantId = row.merchantId || row.mid || row.merchantId || row.id;
            if (!merchantId) return;
            try {
                // 如果是免密登录（visitToken）则不调用后台切换接口，只更新本地状态并跳转
                if (!this.$store.state.user.visitToken) {
                    await set_last_merchant({ merchantId });
                    this.$store.commit('user/UPDATE_USERINFO', { merchantId });
                    // 更新 merchant detail，确保顶部下拉展示正确的门店名称
                    try {
                        const detailRes = await get_merchant_detail({ merchantId });
                        if (detailRes) this.$store.commit('user/SET_MERCHANT_DETAIL', detailRes);
                    } catch (e) {
                        // ignore
                    }
                    this.$router.push({ name: 'home' });
                } else {
                    // 免密登录：直接更新本地 userInfo 并获取门店详情用于显示
                    this.$store.commit('user/UPDATE_USERINFO', { merchantId });
                    try {
                        const detailRes = await get_merchant_detail({ merchantId });
                        if (detailRes) this.$store.commit('user/SET_MERCHANT_DETAIL', detailRes);
                    } catch (e) {
                        // ignore
                    }
                    this.$router.push({ name: 'home' });
                }
            } catch (err) {
                // 出错时记录日志但不阻断 UI
                // eslint-disable-next-line no-console
                console.error('goToMerchantHomeForRow error', err);
            }
        },
        onRowClick({ row }) {
            // 点击表格行时触发跳转到对应门店的首页
            if (row && !row.isTotal) {
                this.goToMerchantHomeForRow(row);
            }
        }
    }
};
</script>

<style scoped lang="scss">
@import '@/assets/scss/media/common';
.group-navbar {
    background: #ffffff;
    border-bottom: 1px solid rgba(0, 0, 0, 0.06);
    padding: 8px 16px;
    width: 100%;
    box-sizing: border-box;
    position: relative;
    z-index: 20;
    display: flex;
    align-items: center;
    justify-content: space-between;

    ::v-deep .dropdown-user-link {
        margin-left: 0 !important;
    }
}
.group-content {
    /* 扩宽页面主体以便表格可以撑开更多列 */
    /* 使用通用响应式工具：自动将 px 转换为响应式 */
    /* 上下 32px，左右 120px */
    margin-top: responsive-px(32px);
    margin-bottom: responsive-px(32px);
    margin-left: responsive-px(40px);
    margin-right: responsive-px(40px);
    background: transparent;
}

.group-panel-card {
    @include responsive(padding, 16px);
    background: #ffffff;
    border-radius: 4px;
    @include responsive(margin-bottom, 16px);
    box-shadow: none;
}

/* 表格外层容器允许横向滚动，表格最小宽度保证列可展开 */
.group-panel-table {
    overflow-x: hidden;
}
.group-panel-table .p-table-wrapper {
    width: 100% !important;
}

/* 强制 el-table 跟随容器宽度，自适应列分配 */
.group-panel-table ::v-deep .el-table {
    width: 100% !important;
    table-layout: auto !important;
}

.group-panel-table ::v-deep .el-table__header-wrapper {
    overflow-x: hidden !important;
}

.group-panel-table ::v-deep .el-table__body-wrapper {
    overflow-x: auto;
}

/* 明细行可点击，悬停显示手型 */
.group-panel-table ::v-deep .el-table__body-wrapper tbody tr {
    cursor: pointer;
}

/* 底部 Total 汇总行加粗（含固定列区域） */
.group-panel-table ::v-deep .el-table__footer-wrapper td,
.group-panel-table ::v-deep .el-table__fixed-footer-wrapper td,
.group-panel-table ::v-deep .el-table__footer-wrapper .cell,
.group-panel-table ::v-deep .el-table__fixed-footer-wrapper .cell {
    font-weight: 700 !important;
}

.group-navbar-left {
    display: flex;
    align-items: center;
    justify-content: flex-start;
    width: auto;
    box-sizing: border-box;

    .group-logo-icon {
        width: 114px;
        margin-right: 40px;
        display: inline-block;
    }
}

/* 直接渲染右侧头部控件的容器样式（本页面局部，不影响全局） */
.group-navbar-right {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    width: auto;
    box-sizing: border-box;
}

.group-navbar-right ::v-deep .dropdown-language,
.group-navbar-right ::v-deep .dropdown-user-link {
    display: inline-flex !important;
    align-items: center !important;
    margin-left: 14px !important;
    white-space: nowrap !important;
}

/* 给 user-nav 增加右侧间距，防止靠边紧贴 */
.group-navbar-right ::v-deep .user-nav {
    margin-right: 10px !important;
    color: #333333;
}

/* 移除 header 内部 ul/li 的默认列表符号和额外内边距 */
::v-deep .group-navbar-right li {
    list-style: none !important;
}
</style>
