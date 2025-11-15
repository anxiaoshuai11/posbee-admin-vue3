<template>
    <div>
        <div class="w-full">
            <div class="default-card export-header w-full flex-row align-content-center justify-content-between" @touchmove.prevent>
                <SubTitle :title="$t('mealSaleReport.menuSaleTitle')" back-router="report"></SubTitle>
                <el-button type="success" @click="exportMenuRank">{{ $t('export') }}</el-button>
            </div>
            <div class="line"></div>
            <FilterSearch
                class="default-card"
                ref="filterSearch"
                :key="'filterSearch' + searchRandom"
                typeName="SaleReport"
                :searchParams="searchParams"
                :search-loading="searchLoading"
                @search="search"
                @reset="resetSearchBtn"
            />
            <HeaderCount :saleCounts="saleCounts" />
            <div class="default-card p-40 w-full mt-16">
                <MealSaleTop :tableData="mealSaleTopData" :searchParams="searchParams" />
                <TasteSaleTop :tableData="modifierSaleTopData" :searchParams="searchParams" />
                <SaleClassStatistics v-show="saleClassStatisticsData.length > 0" :tableData="saleClassStatisticsData" :searchParams="searchParams" />
                <ClassStatistics :tableData="classStatisticsData" />
                <MenuStatistics :tableData="menuStatisticsData" />
                <UnSaleMeal ref="unSaleMeal" :searchParams="unSaleMealSearchParams" />
            </div>
            <MealDetailPopup />
            <TasteDetailPopup />
        </div>
    </div>
</template>

<script>
import { shortcuts, reportOption } from '../../option';
import { timeCount } from '@/utils/time';
import { orderAllStatus } from '@/mixins/orderStatus';
import { mapState } from 'vuex';
import { exportFileFun } from '@/utils/export';
import { meal_sale_overview, report_sale_meal, report_sale_modifier_top, sale_class_statistics, class_statistics, menu_statistics, export_menu_sale_report } from '@/api/modules/report';
import CardType from '@/views/report/sale/sale-report/components/CardType.vue';
import MealDetailPopup from '@/views/report/components/MealDetailPopup.vue';
import TasteDetailPopup from '@/views/report/components/TasteDetailPopup.vue';
import SaleClassStatistics from '@/views/report/menu/menu-leader/components/SaleClassStatistics.vue';
import TasteSaleTop from '@/views/report/menu/menu-leader/components/TasteSaleTop.vue';
import MealSaleTop from '@/views/report/menu/menu-leader/components/MealSaleTop.vue';
import ClassStatistics from './components/ClassStatistics.vue';
import MenuStatistics from './components/MenuStatistics.vue';
import UnSaleMeal from './components/UnSaleMeal.vue';
import HeaderCount from './components/HeaderCount.vue';
import ShortcutDatePicker from '@/views/report/components/ShortcutDatePicker.vue';
import FilterSearch from '@/views/report/components/FilterSearch.vue';
import merchant from '@/store/merchant';

export default {
    name: 'menu-meal-sale-report',
    components: {
        FilterSearch,
        ShortcutDatePicker,
        TasteDetailPopup,
        MealDetailPopup,
        CardType,
        SaleClassStatistics,
        TasteSaleTop,
        MealSaleTop,
        ClassStatistics,
        UnSaleMeal,
        HeaderCount,
        MenuStatistics
    },
    mixins: [orderAllStatus],
    computed: {
        ...mapState('user', ['merchantDetail']),
        params() {
            return {
                startTime: Date.convertToTimeStringInTimezone({ timeString: this.searchParams.datePicker[0], format: 'YYYY-MM-DD hh:mm:ss A' }),
                endTime: Date.convertToTimeStringInTimezone({ timeString: this.searchParams.datePicker[1], format: 'YYYY-MM-DD hh:mm:ss A' }),
                orderType: this.searchParams.mealType && this.searchParams.mealType.length ? this.searchParams.mealType.join(',') : '',
                merchantId: this.merchantDetail.merchantId,
                orderChannel: this.searchParams.orderWay && this.searchParams.orderWay.length ? this.searchParams.orderWay.join(',') : '',
                operatorId: this.searchParams.operatorId
            };
        }
    },
    data() {
        return {
            showMask: false,
            menuOptions: [...reportOption],
            // 就餐方式
            random: 0,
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
            searchRandom: 0,
            saleCounts: {}, // 上面4个方框的数据
            mealSaleTopData: [], //餐品销售排行榜top10
            modifierSaleTopData: [], // 口味加料排行榜top10
            saleClassStatisticsData: [], // 销售分类统计
            classStatisticsData: [],
            menuStatisticsData: [],
            unSaleMealSearchParams: null,
            searchLoading: false
        };
    },
    methods: {
        async search() {
            this.unSaleMealSearchParams = { ...this.params };
            this.searchLoading = true;
            try {
                await this.getDatas();
            } finally {
                this.searchLoading = false;
            }
        },
        async getDatas() {
            const params = { ...this.params };
            const p1 = meal_sale_overview(params);
            const p2 = report_sale_meal(params);
            const p3 = report_sale_modifier_top({
                ...params,
                pageNum: 1,
                pageSize: 10
            });
            const p4 = sale_class_statistics(params);
            const p5 = class_statistics(params);
            const p6 = menu_statistics(params);
            const [counts, mealTop, modifierTop, saleClassStats, classStats, menuStats] = await Promise.all([p1, p2, p3, p4, p5, p6]);
            this.saleCounts = counts;
            this.mealSaleTopData = mealTop;
            this.modifierSaleTopData = modifierTop;
            this.saleClassStatisticsData = saleClassStats;
            this.classStatisticsData = classStats;
            this.menuStatisticsData = menuStats;
            await this.$nextTick();
            const unSaleRef = this.$refs.unSaleMeal;
            if (unSaleRef && typeof unSaleRef.getSaleClass === 'function') {
                const maybePromise = unSaleRef.getSaleClass();
                if (maybePromise && typeof maybePromise.then === 'function') {
                    await maybePromise;
                }
            }
        },
        resetSearchBtn() {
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
            this.search();
        },
        exportMenuRank() {
            const params = {
                ...this.params,
                operatorUsername: this.$refs.filterSearch.waiterList.find((item) => item.accountId == this.searchParams.operatorId)?.nickName ?? $t('all')
            };
            export_menu_sale_report(params).then((response) => {
                exportFileFun(response, `${this.$t('mealSaleReport.menuSaleTitle')}.xlsx`);
            });
        }
    },
    beforeRouteEnter(to, from, next) {
        next((vm) => {
            const listRoute = ['meal-analysis', 'taste-analysis', 'saleClass-analysis'];
            if (!listRoute.includes(from.name) || JSON.stringify(from.params) === '{}') {
                vm.resetSearchBtn(from.name);
            }
        });
    }
};
</script>

<style scoped lang="scss">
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

@media screen and (max-width: 750px) {
    .p-40 {
        padding: 20px;
    }
}
</style>
