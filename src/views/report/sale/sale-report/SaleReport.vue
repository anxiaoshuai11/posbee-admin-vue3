<template>
    <div>
        <MaskMenu :options="menuOptions" />
        <div class="w-full">
            <div class="default-card w-full flex-row align-content-center justify-content-between export-header" @touchmove.prevent>
                <SubTitle :title="$t('salesReport')" back-rou ter="report"></SubTitle>
                <div class="export-box">
                    <el-button type="success" @click="exportOverview">{{ $t('export') }}</el-button>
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
                            <b-button style="width: 130px" variant="primary" @click="exportData">{{ $t('sure') }}</b-button>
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
                    @search="updateTableData"
                    @export="exportData"
                    @reset="resetSearchBtn"
                    @default="getExportFilter"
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
                        <!-- <OverView v-if="Object.keys(this.popData).length >= 4" :saleDatas="saleDatas" :popData="popData" /> -->
                        <OverView
                            ref="overViewComponents"
                            :params="{
                                startTime,
                                endTime,
                                ...searchParams
                            }"
                        />
                        <!-- 订单来源 -->
                        <OrderReport :tableData="orderReport" />
                        <!-- 就餐方式 -->
                        <EatWay :tableData="dineWay" />
                        <!-- 支付方式 -->
                        <PayMethod :tableData="payMethods" />
                        <!-- 信用卡类型 -->
                        <CardType :tableData="cardType" />
                        <!-- 刷卡设备列表 -->
                        <CardEquipment v-if="modulesShow" :tableData="CardEquipMsg" />
                        <!-- 现金报表 -->
                        <Cash v-if="modulesShow" :tableData="CashReport" />
                        <!-- 未付报表 -->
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
import { formatAMPM, timeCount, getDateTimeZone, noZoneFormatAMPM } from '@/utils/time';
import { mapState, mapGetters } from 'vuex';
import { exportFileFun } from '@/utils/export';
import { getSaleCounts, getOrderReport, report_sale_order_type, report_sale_pay, report_sale_card, getCardEquipMsg, getRevenueCash, getUnpaidList, export_report_overview } from '@/api/modules/report';
import OverView from './components/OverView.vue';
import OrderReport from './components/OrderReport.vue';
import PayMethod from './components/PayMethod.vue';
import EatWay from './components/EatWay.vue';
import CardType from './components/CardType.vue';
import CardEquipment from './components/CardEquipment.vue';
import Cash from './components/Cash.vue';
import UnPaid from './components/Unpaid.vue';
import MealSaleTop from '@/views/report/menu/menu-leader/components/MealSaleTop.vue';
import FilterSearch from '@/views/report/components/FilterSearch';
import HeaderCount from './components/HeaderCount.vue';
import { get_table_header, update_table_header } from '@/api/modules/tableSet';
export default {
    components: { FilterSearch, MealSaleTop, MenuTab, HeaderCount, OverView, PayMethod, OrderReport, EatWay, CardType, CardEquipment, Cash, UnPaid },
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
                    time: item.getTime()
                })),
                orderWay: [''],
                mealType: ['']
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
            modulesShow: true
        };
    },
    created() {
        // 获取导出筛选
        this.getExportFilter();
        // 获取报表数据
        this.updateTableData();

        window.addEventListener('resize', this.handleResize);
    },
    destroyed() {
        window.removeEventListener('resize', this.handleResize);
    },
    computed: {
        ...mapGetters('app', ['currentBreakPoint']),
        ...mapState('user', ['merchantDetail']),
        startTime() {
            return getDateTimeZone(this.searchParams.datePicker[0]);
        },
        endTime() {
            return getDateTimeZone(this.searchParams.datePicker[1]);
        }
    },
    methods: {
        formatAMPM,
        noZoneFormatAMPM,
        getSelectArr(arr) {
            this.showTableArr = arr;
        },
        // 获取导出筛选项
        getExportFilter() {
            get_table_header({
                merchantId: this.merchantDetail.merchantId,
                type: 11
            }).then((res) => {
                if (res) {
                    this.exportFilterList = JSON.parse(res);
                }
            });
        },
        // 现金报表数据过滤
        filterCashDatas(data) {
            let list = [];
            for (const key in data) {
                if (data[key]) {
                    list.push({ cashName: this.$t(key), ...data[key] });
                }
            }
            return list;
        },
        // 报表数据
        updateTableData() {
            const params = {
                startTime: this.startTime,
                endTime: this.endTime,
                orderType: this.searchParams.mealType && this.searchParams.mealType.length ? this.searchParams.mealType.join(',') : '',
                merchantId: this.merchantDetail.merchantId,
                orderChannel: this.searchParams.orderWay && this.searchParams.orderWay.length ? this.searchParams.orderWay.join(',') : ''
            };

            // 非pos kiosk隐藏现金、刷卡设备报表
            const channel = this.searchParams.orderWay.join(',');
            this.modulesShow = channel.includes('2') || channel.includes('3') || !channel;

            // 销售概览 ---这个页面接口太多了 我挪进去
            this.$refs.overViewComponents && this.$refs.overViewComponents.getPagesData();

            // 报表实收金额&&有效订单&&配送费用
            getSaleCounts(params).then((res) => {
                if (res) {
                    this.saleCounts = res;
                }
            });

            // 订单报表
            getOrderReport(params).then((res) => {
                if (res) {
                    this.orderReport = res;
                }
            });

            // 就餐方式
            report_sale_order_type(params).then((res) => {
                if (res) {
                    this.dineWay = res;
                }
            });
            // 支付方式
            report_sale_pay(params).then((res) => {
                if (res) {
                    this.payMethods = res;
                }
            });
            // 信用卡类型
            report_sale_card(params).then((res) => {
                if (res) {
                    this.cardType = res;
                }
            });
            if (this.modulesShow) {
                // 刷卡设备信息
                getCardEquipMsg(params).then((res) => {
                    if (res) {
                        this.CardEquipMsg = res;
                    }
                });

                // 现金金额报表
                getRevenueCash(params).then((res) => {
                    if (res) {
                        this.CashReport = this.filterCashDatas(res);
                    }
                });
            }
            // 获取未付报表
            getUnpaidList(params).then((res) => {
                if (res) {
                    this.UnpaidList = res;
                }
            });
        },
        resetSearchBtn() {
            this.searchParams = {
                datePicker: timeCount(0, 1),
                shortcuts: shortcuts.map((item) => ({
                    label: `${this.$t(item.text)}`,
                    value: item.value,
                    time: item.getTime()
                })),
                orderWay: [''],
                mealType: ['']
            };
            this.random = Math.random();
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
                lang: localStorage.getItem('posbee_lang'),
                exportIndexs: filterData,
                orderType: this.searchParams.mealType && this.searchParams.mealType.length ? this.searchParams.mealType.join(',') : '',
                merchantId: this.merchantDetail.merchantId,
                orderChannel: this.searchParams.orderWay && this.searchParams.orderWay.length ? this.searchParams.orderWay.join(',') : ''
            };
            export_report_overview(params).then((response) => {
                exportFileFun(response, `${this.$t('salesReport')}_${this.merchantDetail.merchantName}.xlsx`);
                this.$message.success();
                this.menuShow = false;
            });
        },
        handleResize() {
            if (window.innerWidth < 750) {
                if (this.menuShow) {
                    this.menuShow = false;
                }
            }
        },
        // 查看更多
        jumpMorePage(route) {
            this.$router.push({
                name: route,
                query: {
                    params: JSON.stringify(this.searchParams)
                }
            });
        }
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
