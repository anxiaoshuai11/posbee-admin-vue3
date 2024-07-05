<template>
    <div>
        <MaskMenu :options="menuOptions" />
        <div class="w-full">
            <div class="default-card w-full flex-row align-content-center justify-content-between export-header" @touchmove.prevent>
                <SubTitle :title="$t('salesReport')" back-rou ter="report"></SubTitle>
                <el-button type="success" @click="exportOverview">{{ $t('export') }}</el-button>
            </div>
            <div class="default-card">
                <FilterSearch ref="filterSearch" :key="'filterSearch' + random" typeName="SaleReport" :searchParams="searchParams" @search="updateTableData" @reset="resetSearchBtn">
                    <template #selection>
                        <MenuTabMobile @change="getSelectArr" />
                    </template>
                </FilterSearch>
            </div>
            <div class="w-full mt-16 flex-row">
                <div id="menuTab" style="width: 238px" v-if="pc">
                    <MenuTab :options="tapOptions" @change="getSelectArr" style="position: sticky; top: 0px" />
                </div>
                <div class="w-full bg-ffffff pt-40 pb-20 w-100 pl-24 pr-24">
                    <div class="timeTitle">
                        <span>{{ searchParams.datePicker[0] ? noZoneFormatAMPM(searchParams.datePicker[0], 'yyyy/MM/dd hh:mm AM/PM') : $t('startDate') }}</span>
                        <span>-</span>
                        <span>{{ searchParams.datePicker[1] ? noZoneFormatAMPM(searchParams.datePicker[1], 'yyyy/MM/dd hh:mm AM/PM') : $t('endDate') }}</span>
                    </div>
                    <div class="d-flex flex-column" style="max-width: 560px">
                        <OverView
                            id="overview"
                            ref="overview"
                            :key="'overview' + random"
                            v-if="showTab('overview')"
                            :end-time="endTime"
                            :start-time="startTime"
                            :order-type="searchParams.mealType"
                            :order-channel="searchParams.orderWay"
                        />
                        <EatWay
                            id="eatWay"
                            ref="eatWay"
                            :key="'eatWay' + random"
                            v-if="showTab('eatWay')"
                            :end-time="endTime"
                            :start-time="startTime"
                            :order-type="searchParams.mealType"
                            :order-channel="searchParams.orderWay"
                        />
                        <PayMethod
                            id="paymentMethods"
                            ref="paymentMethods"
                            :key="'paymentMethods' + random"
                            v-if="showTab('paymentMethods')"
                            :end-time="endTime"
                            :start-time="startTime"
                            :order-type="searchParams.mealType"
                            :order-channel="searchParams.orderWay"
                        />
                        <CardType
                            id="cardType"
                            ref="cardType"
                            :key="'cardType' + random"
                            v-if="showTab('cardType')"
                            :end-time="endTime"
                            :start-time="startTime"
                            :order-type="searchParams.mealType"
                            :order-channel="searchParams.orderWay"
                        />

                        <Integral
                            id="integral"
                            ref="integral"
                            :key="'integral' + random"
                            v-if="showTab('integral')"
                            :end-time="endTime"
                            :start-time="startTime"
                            :order-type="searchParams.mealType"
                            :order-channel="searchParams.orderWay"
                        />
                        <Coupon
                            id="couponD"
                            ref="couponD"
                            :key="'couponD' + random"
                            v-if="showTab('couponD')"
                            :end-time="endTime"
                            :start-time="startTime"
                            :order-type="searchParams.mealType"
                            :order-channel="searchParams.orderWay"
                        />
                        <Tax
                            id="tax"
                            ref="tax"
                            :key="'tax' + random"
                            v-if="showTab('tax')"
                            :end-time="endTime"
                            :start-time="startTime"
                            :order-type="searchParams.mealType"
                            :order-channel="searchParams.orderWay"
                        />
                        <div class="pt-16" v-if="showTab('meal') || showTab('charge') || showTab('saleClass')">
                            <div>
                                <span class="table-title">{{ this.$t('menuAbout') }}</span>
                                <span class="table-tip ml-8">{{ this.$t('orderTimeStatistics') }}</span>
                            </div>
                        </div>
                        <Meal
                            id="meal"
                            ref="meal"
                            :key="'meal' + random"
                            v-if="showTab('meal')"
                            :end-time="endTime"
                            :start-time="startTime"
                            :order-type="searchParams.mealType"
                            :order-channel="searchParams.orderWay"
                        />
                        <TasteLibrary
                            id="charge"
                            ref="charge"
                            :key="'charge' + random"
                            v-if="showTab('charge')"
                            :end-time="endTime"
                            :start-time="startTime"
                            :order-type="searchParams.mealType"
                            :order-channel="searchParams.orderWay"
                        />
                        <SaleClass
                            id="saleClass"
                            ref="saleClass"
                            :key="'saleClass' + random"
                            v-if="showTab('saleClass')"
                            :end-time="endTime"
                            :start-time="startTime"
                            :order-type="searchParams.mealType"
                            :order-channel="searchParams.orderWay"
                        />
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import { shortcuts, reportOption, tapOptions } from '../../option';
import MenuTab from '../../components/MenuTab.vue';
import MenuTabMobile from '../../components/MenuTabMobile.vue';
import { formatAMPM, timeCount, getDateTimeZone, noZoneFormatAMPM } from '@/utils/time';
import { mapState, mapGetters } from 'vuex';
import { exportFileFun } from '@/utils/export';
import { export_report_overview } from '@/api/modules/report';
import OverView from './components/OverView.vue';
import PayMethod from './components/PayMethod.vue';
import EatWay from './components/EatWay.vue';
import CardType from './components/CardType.vue';
import Integral from './components/Integral.vue';
import Coupon from './components/coupon.vue';
import Tax from './components/Tax.vue';
import Meal from './components/Meal.vue';
import TasteLibrary from './components/TasteLibrary.vue';
import SaleClass from './components/SaleClass.vue';
import MealSaleTop from '@/views/report/menu/menu-leader/components/MealSaleTop.vue';
import FilterSearch from '@/views/report/components/FilterSearch';
export default {
    components: { FilterSearch, MealSaleTop, MenuTab, MenuTabMobile, OverView, PayMethod, EatWay, CardType, Integral, Coupon, Tax, Meal, TasteLibrary, SaleClass },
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
            }
        };
    },
    computed: {
        ...mapGetters('app', ['currentBreakPoint']),
        ...mapState('user', ['merchantDetail']),
        startTime() {
            return getDateTimeZone(this.searchParams.datePicker[0]);
        },
        endTime() {
            return getDateTimeZone(this.searchParams.datePicker[1]);
        },
        pc() {
            return this.currentBreakPoint == 'sm' || this.currentBreakPoint == 'xl' || this.currentBreakPoint == 'lg' || this.currentBreakPoint == 'md';
        }
    },
    // 组件挂载后添加监听事件
    mounted() {
        if (this.pc) {
            window.addEventListener('scroll', this.handleScroll, true);
        }
    },
    beforeDestroy() {
        if (this.pc) {
            window.removeEventListener('scroll', this.handleScroll, true);
        }
    },
    methods: {
        formatAMPM,
        noZoneFormatAMPM,
        // 我这里监听的是侧边的滚动条
        handleScroll: (e) => {
            // 滚动时，距离顶部的距离
            let scrollTop = document.documentElement.scrollTop || document.body.scrollTop || e.target.scrollTop;
            // 当滚动距离大于屏幕十分之一
            document.getElementById('menuTab').style.top = scrollTop === 0 ? '288px' : scrollTop < 210 ? `${288 - scrollTop}px` : '90px';
        },
        getSelectArr(arr) {
            this.showTableArr = arr;
        },
        showTab(label) {
            const result = this.showTableArr.filter((item) => item.label === label);
            return result.length === 1;
        },
        updateTableData() {
            this.$refs.overview && this.$refs.overview.getSaleOverview();
            this.$refs.eatWay && this.$refs.eatWay.getSaleOrderType();
            this.$refs.paymentMethods && this.$refs.paymentMethods.getSalePay();
            this.$refs.cardType && this.$refs.cardType.getSaleCard();
            this.$refs.integral && this.$refs.integral.getSalePoint();
            this.$refs.tax && this.$refs.tax.getSaleTax();
            this.$refs.couponD && this.$refs.couponD.getCouponList();
            this.$refs.meal && this.$refs.meal.getSaleMeal();
            this.$refs.charge && this.$refs.charge.getSaleTasteLibrary();
            this.$refs.saleClass && this.$refs.saleClass.getSaleClass();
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
            const params = {
                startTime: this.startTime,
                endTime: this.endTime,
                orderType: this.searchParams.mealType && this.searchParams.mealType.length ? this.searchParams.mealType.join(',') : '',
                merchantId: this.merchantDetail.merchantId,
                orderChannel: this.searchParams.orderWay && this.searchParams.orderWay.length ? this.searchParams.orderWay.join(',') : ''
            };
            export_report_overview(params).then((response) => {
                exportFileFun(response, `${this.$t('salesReport')}.xlsx`);
            });
        }
    }
};
</script>

<style scoped lang="scss">
.timeTitle {
    font-size: 20px;
    font-style: normal;
    font-weight: 700;
    line-height: normal;
}

.table-title {
    font-size: 18px;
    font-style: normal;
    font-weight: 700;
    line-height: normal;
}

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

@media screen and (max-width: 576px) {
    .timeTitle {
        font-size: 14px;
    }
}
</style>
