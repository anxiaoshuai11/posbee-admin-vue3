<template>
    <div>
        <div class="w-full">
            <div class="default-card w-full flex-row align-content-center justify-content-between export-header" @touchmove.prevent>
                <SubTitle :title="$t('salesReport')" back-router="report"></SubTitle>
                <div class="export-box">
                    <b-button variant="success" @click="exportOverview">{{ $t('export') }}</b-button>
                    <div class="export-menu pc-show" v-show="menuShow">
                        <MenuTab :defaultChoose="exportFilterList" @change="getSelectArr" />
                        <div class="flex-row justify-content-around mt-20">
                            <b-button
                                style="width: 130px"
                                variant="outline-primary"
                                @click="
                                    menuShow = false;
                                    getExportFilter();
                                "
                            >
                                {{ $t('cancel') }}
                            </b-button>
                            <b-button style="width: 130px" variant="primary" :disabled="exportLoad" @click="exportData">{{ $t('sure') }}</b-button>
                        </div>
                    </div>
                </div>
            </div>
            <div class="default-card">
                <FilterSearch
                    ref="filterSearch"
                    :key="'filterSearch' + random"
                    typeName="SaleReport"
                    :searchParams="searchParams"
                    :search-loading="searchLoading"
                    @search="updateTableData"
                    @export="exportData"
                    @reset="resetSearchBtn"
                    @default="getExportFilter"
                    @shortChange="shortChange"
                >
                    <template slot="selection">
                        <MenuTab :defaultChoose="exportFilterList" @change="getSelectArr" />
                    </template>
                </FilterSearch>
            </div>
            <!-- 实收金额 && 有效订单 && 配送费用 -->
            <HeaderCount v-if="JSON.stringify(saleCounts) != '{}'" :saleCounts="saleCounts" />
            <div class="w-full flex-row">
                <div class="w-full bg-ffffff pb-20 w-100 pl-24 pr-24">
                    <div class="d-flex flex-column">
                        <!-- 收入报表 -->
                        <OverView
                            ref="overViewComponents"
                            :params="{
                                startTime: startTime,
                                endTime: endTime,
                                ...searchParams
                            }"
                            @nextGo="getOtherDatas"
                            @factor4EnabledChange="handleFactor4EnabledChange"
                        />
                        <!-- 订单来源 -->
                        <OrderReport :tableData="orderReport" />
                        <!-- 就餐方式 -->
                        <EatWay :tableData="dineWay" />
                        <!-- 支付方式 -->
                        <PayMethod :searchParams="searchParams" :tableData="payMethods" />
                        <!-- 信用卡类型 -->
                        <CardType :searchParams="searchParams" :tableData="cardType" />
                        <!-- 刷卡设备列表 -->
                        <CardEquipment :tableData="CardEquipMsg" />
                        <!-- 现金报表 -->
                        <Cash :tableData="CashReport" />
                        <!-- 礼品卡 -->
                        <GiftCard :tableData="giftCardList" :isFactor4Enabled="isFactor4Enabled" v-if="showGiftCard" />
                        <!-- 未完成报表 -->
                        <UnPaid :tableData="UnpaidList" />
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import { shortcuts, reportOption, tapOptions } from '../../option';
import MenuTab from './components/MenuTab.vue';
import { timeCount, localTimeFormat, timeStamp } from '@/utils/time';
import { mapState, mapGetters } from 'vuex';
import { exportFileFun } from '@/utils/export';
import {
    get_sale_counts,
    get_order_report,
    report_sale_order_type,
    report_sale_pay,
    report_sale_card,
    get_card_equip_msg,
    get_revenue_cash,
    get_unpaid_list,
    export_report_overview,
    report_sale_giftcard,
    replace_local_zone
} from '@/api/modules/report';
import OverView from './components/OverView.vue';
import OrderReport from './components/OrderReport.vue';
import PayMethod from './components/PayMethod.vue';
import EatWay from './components/EatWay.vue';
import CardType from './components/CardType.vue';
import CardEquipment from './components/CardEquipment.vue';
import Cash from './components/Cash.vue';
import UnPaid from './components/Unpaid.vue';
import GiftCard from './components/GiftCard.vue';
import MealSaleTop from '@/views/report/menu/menu-leader/components/MealSaleTop.vue';
import FilterSearch from '@/views/report/components/FilterSearch';
import HeaderCount from './components/HeaderCount.vue';
import { get_table_header, update_table_header } from '@/api/modules/tableSet';
export default {
    name: 'sales-report',
    components: { FilterSearch, MealSaleTop, MenuTab, HeaderCount, OverView, PayMethod, OrderReport, EatWay, CardType, CardEquipment, Cash, UnPaid, GiftCard },
    data() {
        return {
            showMask: false,
            menuOptions: [...reportOption],
            tapOptions: [...tapOptions],
            showTableArr: [],
            scrollContainerId: 'overviewContainer',
            random: 0,
            // 就餐方式
            searchParams: {
                datePicker: timeCount(0, 1),
                shortcuts: shortcuts.map((item) => ({
                    label: `${this.$t(item.text)}`,
                    value: item.value,
                    time: item.valueOf()
                })),
                orderWay: [''],
                mealType: [''],
                operatorId: '',
                shortValue: 0
            },
            filterModules: false,
            menuShow: false, // 是否展示导出筛选项
            exportFilterList: [], // 筛选项列表回显
            saleCounts: {}, // 报表实收金额&&有效订单&&配送费用
            saleDatas: {}, // 销售概览
            orderReport: [], // 订单报表
            dineWay: [], // 就餐方式
            payMethods: [], // 支付方式
            cardType: [], // 信用卡类型
            CardEquipMsg: [], // 刷卡设备信息
            CashReport: [], // 现金报表
            UnpaidList: [], // 未付报表
            popData: {},
            giftCardList: [], // 礼品卡列表
            fromRouter: '',
            exportLoad: false,
            searchLoading: false,
            isFactor4Enabled: false // Factor4 是否开启
        };
    },
    created() {
        // 获取导出筛选
        this.getExportFilter();
        window.addEventListener('resize', this.handleResize);
    },
    destroyed() {
        window.removeEventListener('resize', this.handleResize);
    },
    computed: {
        ...mapGetters('app', ['currentBreakPoint']),
        ...mapState('user', ['merchantDetail']),
        startTime() {
            let timeString = this.searchParams?.datePicker?.length > 0 ? this.searchParams.datePicker[0] : timeCount(0, 1)[0];
            return Date.convertToTimeStringInTimezone({ timeString, format: 'YYYY-MM-DD hh:mm:ss A' });
        },
        endTime() {
            let timeString = this.searchParams?.datePicker?.length > 0 ? this.searchParams.datePicker[1] : timeCount(0, 1)[1];
            return Date.convertToTimeStringInTimezone({ timeString, format: 'YYYY-MM-DD hh:mm:ss A' });
        },
        showGiftCard() {
            return this.searchParams.orderWay?.some((val) => val === '' || val == 2);
        }
    },
    methods: {
        localTimeFormat,
        getSelectArr(arr) {
            this.showTableArr = arr;
        },
        // 处理 Factor4 启用状态变化
        handleFactor4EnabledChange(enabled) {
            this.isFactor4Enabled = enabled ?? false;
        },
        // 获取导出筛选项
        getExportFilter() {
            // 如果用户已经选择了筛选项，优先使用用户的选择，将其 id 数组同步到 exportFilterList
            if (this.showTableArr && this.showTableArr.length > 0) {
                this.exportFilterList = this.showTableArr.map((item) => item.id);
                return;
            }
            // 如果用户没有选择，则从服务器获取保存的筛选列表
            get_table_header({
                merchantId: this.merchantDetail.merchantId,
                type: 11
            }).then((res) => {
                if (res) {
                    this.exportFilterList = JSON.parse(res);
                }
            });
        },
        // 报表数据
        async updateTableData() {
            const params = {
                startTime: this.startTime,
                endTime: this.endTime,
                orderType: this.searchParams.mealType && this.searchParams.mealType.length ? this.searchParams.mealType.join(',') : '',
                merchantId: this.merchantDetail.merchantId,
                orderChannel: this.searchParams.orderWay && this.searchParams.orderWay.length ? this.searchParams.orderWay.join(',') : '',
                operatorId: this.searchParams.operatorId
            };
            // 报表实收金额&&有效订单&&配送费用
            this.searchLoading = true;
            get_sale_counts(params)
                .then((res) => {
                    if (res) {
                        this.saleCounts = res;
                    }
                })
                .catch(() => {
                    this.searchLoading = false;
                })
                .finally(() => {
                    // 销售概览 ---这个页面接口太多了 我挪进去
                    this.$nextTick(() => {
                        this.$refs.overViewComponents.getPagesData();
                    });
                });
        },
        async getOtherDatas(params) {
            // 独立调用各个接口，每个接口返回后立即更新对应数据，不互相等待
            // 使用 Promise.allSettled 等待所有接口完成，searchLoading 在所有接口返回或任一接口报错时变为 false
            let hasError = false;
            const promises = [];

            const orderReportPromise = get_order_report(params)
                .then((res) => {
                    this.orderReport = res ?? [];
                })
                .catch(() => {
                    this.orderReport = [];
                    hasError = true;
                    this.searchLoading = false;
                });
            promises.push(orderReportPromise);

            const dineWayPromise = report_sale_order_type(params)
                .then((res) => {
                    this.dineWay = res ?? [];
                })
                .catch(() => {
                    this.dineWay = [];
                    hasError = true;
                    this.searchLoading = false;
                });
            promises.push(dineWayPromise);

            const payMethodsPromise = report_sale_pay(params)
                .then((res) => {
                    this.payMethods = res ?? [];
                })
                .catch(() => {
                    this.payMethods = [];
                    hasError = true;
                    this.searchLoading = false;
                });
            promises.push(payMethodsPromise);

            const cardTypePromise = report_sale_card(params)
                .then((res) => {
                    this.cardType = res ?? [];
                })
                .catch(() => {
                    this.cardType = [];
                    hasError = true;
                    this.searchLoading = false;
                });
            promises.push(cardTypePromise);

            const cardEquipMsgPromise = get_card_equip_msg(params)
                .then((res) => {
                    this.CardEquipMsg = res ?? [];
                })
                .catch(() => {
                    this.CardEquipMsg = [];
                    hasError = true;
                    this.searchLoading = false;
                });
            promises.push(cardEquipMsgPromise);

            const cashReportPromise = get_revenue_cash(params)
                .then((res) => {
                    this.CashReport = res ?? [];
                })
                .catch(() => {
                    this.CashReport = [];
                    hasError = true;
                    this.searchLoading = false;
                });
            promises.push(cashReportPromise);

            const giftCardListPromise = report_sale_giftcard(params)
                .then((res) => {
                    this.giftCardList = res ?? [];
                })
                .catch(() => {
                    this.giftCardList = [];
                    hasError = true;
                    this.searchLoading = false;
                });
            promises.push(giftCardListPromise);

            const unpaidListPromise = get_unpaid_list(params)
                .then((res) => {
                    this.UnpaidList = res ?? [];
                })
                .catch(() => {
                    this.UnpaidList = [];
                    hasError = true;
                    this.searchLoading = false;
                });
            promises.push(unpaidListPromise);

            // 等待所有接口完成，如果之前没有错误，则在这里设置 searchLoading 为 false
            Promise.allSettled(promises).then(() => {
                if (!hasError) {
                    this.searchLoading = false;
                }
            });
        },
        resetSearchBtn(from) {
            this.searchParams = {
                datePicker: timeCount(0, 1),
                shortcuts: shortcuts.map((item) => ({
                    label: `${this.$t(item.text)}`,
                    value: item.value,
                    time: item.valueOf()
                })),
                orderWay: [''],
                mealType: [''],
                operatorId: '',
                shortValue: 0
            };
            if (from) {
                this.random = Math.random();
            }
        },
        exportOverview() {
            if (window.innerWidth > 750) {
                this.menuShow = !this.menuShow;
            } else {
                // mobile 端
                this.$refs.filterSearch.showContent = !this.$refs.filterSearch.showContent;
                this.$refs.filterSearch.selectionShow = false;
            }
        },
        exportData() {
            this.exportLoad = true;
            const filterData = this.showTableArr.map((item) => item.id);
            // 保存上次导出筛选
            update_table_header({
                htmlJson: JSON.stringify(filterData),
                merchantId: this.merchantDetail.merchantId,
                type: 11
            }).then(() => {
                this.getExportFilter();
            });
            const params = {
                startTime: this.startTime,
                endTime: this.endTime,
                exportIndexs: filterData,
                orderType: this.searchParams.mealType && this.searchParams.mealType.length ? this.searchParams.mealType.join(',') : '',
                merchantId: this.merchantDetail.merchantId,
                orderChannel: this.searchParams.orderWay && this.searchParams.orderWay.length ? this.searchParams.orderWay.join(',') : '',
                operatorId: this.searchParams.operatorId,
                operatorUsername: this.$refs.filterSearch.waiterList.find((item) => item.accountId == this.searchParams.operatorId)?.nickName ?? $t('all')
            };
            export_report_overview(params)
                .then((response) => {
                    exportFileFun(response, `${this.$t('salesReport')}_${this.merchantDetail.merchantName}.xlsx`);
                    this.$message.success();
                    this.menuShow = false;
                })
                .finally(() => {
                    this.exportLoad = false;
                });
        },
        handleResize() {
            if (window.innerWidth < 750) {
                if (this.menuShow) {
                    this.menuShow = false;
                }
            }
        },
        shortChange(val) {
            this.searchParams.shortValue = val;
        }
    },
    beforeRouteEnter(to, from, next) {
        next((vm) => {
            const listRoute = ['pay-method', 'pay-card'];
            if (!listRoute.includes(from.name) || JSON.stringify(from.params) === '{}') {
                vm.resetSearchBtn(from.name);
                vm.updateTableData();
            }
        });
    }
};
</script>
<style lang="scss">
.popperClass {
    width: 300px;
}
</style>
<style scoped lang="scss">
.table-tip {
    font-size: 14px;
    font-style: normal;
    font-weight: 400;
    line-height: normal;
    color: #666;
}

.table-content-scroll {
    height: 708px;
    overflow-x: hidden;
    overflow-y: scroll;
    -ms-overflow-style: none;
    scrollbar-width: none;

    &::-webkit-scrollbar {
        display: none;
    }
}

.export-box {
    position: relative;
    .export-menu {
        position: absolute;
        width: 300px;
        right: 0;
        z-index: 2001;
        background: #fff;
        border-radius: 10px;
        padding: 10px;
        box-sizing: border-box;
        box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
    }
}

@media screen and (max-width: 750px) {
    .bg-ffffff {
        background: #f5f5f5;
    }
    .pr-24 {
        padding-right: 0 !important;
    }
    .pl-24 {
        padding-left: 0 !important;
    }
}
</style>
