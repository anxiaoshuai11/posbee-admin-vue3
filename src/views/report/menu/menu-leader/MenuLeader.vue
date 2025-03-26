<template>
    <div>
        <MaskMenu :options="menuOptions" />
        <div class="w-full">
            <div class="default-card export-header w-full flex-row align-content-center justify-content-between" @touchmove.prevent>
                <SubTitle :title="$t('menuLeaderboard')" back-router="report"></SubTitle>
                <el-button type="success" @click="exportMenuRank">{{ $t('export') }}</el-button>
            </div>
            <div class="line"></div>
            <FilterSearch
                class="default-card"
                ref="filterSearch"
                :key="'filterSearch' + searchRandom"
                typeName="SaleReport"
                :searchParams="searchParams"
                @search="updateTableData"
                @reset="resetSearchBtn"
            />
            <div class="default-card p-40 w-full mt-16" v-if="isMounted">
                <MealSaleTop :key="'meal' + random" ref="meal" :end-time="endTime" :start-time="startTime" :order-type="searchParams.mealType" :order-channel="searchParams.orderWay" />
                <TasteSaleTop :key="'taste' + random" ref="taste" :end-time="endTime" :start-time="startTime" :order-type="searchParams.mealType" :order-channel="searchParams.orderWay" />
                <SaleClassTop :key="'saleClass' + random" ref="saleClass" :end-time="endTime" :start-time="startTime" :order-type="searchParams.mealType" :order-channel="searchParams.orderWay" />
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
import { export_report_menu_rank } from '@/api/modules/report';
import CardType from '@/views/report/sale/sale-report/components/CardType.vue';
import MealDetailPopup from '@/views/report/components/MealDetailPopup.vue';
import TasteDetailPopup from '@/views/report/components/TasteDetailPopup.vue';
import SaleClassTop from '@/views/report/menu/menu-leader/components/SaleClassTop.vue';
import TasteSaleTop from '@/views/report/menu/menu-leader/components/TasteSaleTop.vue';
import MealSaleTop from '@/views/report/menu/menu-leader/components/MealSaleTop.vue';
import ShortcutDatePicker from '@/views/report/components/ShortcutDatePicker.vue';
import FilterSearch from '@/views/report/components/FilterSearch.vue';

export default {
    components: {
        FilterSearch,
        ShortcutDatePicker,
        TasteDetailPopup,
        MealDetailPopup,
        CardType,
        SaleClassTop,
        TasteSaleTop,
        MealSaleTop
    },
    mixins: [orderAllStatus],
    data() {
        return {
            showMask: false,
            menuOptions: [...reportOption],
            // 就餐方式
            random: 0,
            isMounted: false,
            searchParams: {
                datePicker: timeCount(0, 1),
                shortcuts: shortcuts.map((item) => ({
                    label: `${this.$t(item.text)}`,
                    value: item.value,
                    time: item.valueOf()
                })),
                orderWay: [''],
                mealType: ['']
            },
            searchRandom: 0
        };
    },
    methods: {
        resetSearchBtn() {
            this.searchParams = {
                datePicker: timeCount(0, 1),
                shortcuts: shortcuts.map((item) => ({
                    label: `${this.$t(item.text)}`,
                    value: item.value,
                    time: item.valueOf()
                })),
                orderWay: [''],
                mealType: ['']
            };
            this.searchRandom = Math.random();
            this.random = Math.random();
        },
        updateTableData() {
            this.$refs.meal.getSaleMeal();
            this.$refs.taste.getSaleTasteLibrary();
            this.$refs.saleClass.getSaleClass();
        },
        exportMenuRank() {
            const params = {
                startTime: this.startTime,
                endTime: this.endTime,
                orderType: this.searchParams.mealType && this.searchParams.mealType.length ? this.searchParams.mealType.join(',') : '',
                merchantId: this.merchantDetail.merchantId,
                orderChannel: this.searchParams.orderWay && this.searchParams.orderWay.length ? this.searchParams.orderWay.join(',') : ''
            };
            export_report_menu_rank(params).then((response) => {
                exportFileFun(response, `${this.$t('menuLeaderboard')}.xlsx`);
            });
        }
    },
    created() {
        this.$nextTick(() => {
            this.isMounted = true;
        });
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        // startTime() {
        //     if (this.$refs.shortcutDatePicker.dateValue?.length) {
        //         return Date.localTimestampToTimezone({timestamp: this.$refs.shortcutDatePicker.dateValue[0]?.getTime()});
        //     }
        //     return null;
        // },
        startTime() {
            return Date.convertToTimeStringInTimezone({ timeString: this.searchParams.datePicker[0], format: 'YYYY-MM-DD hh:mm:ss A' });
        },
        endTime() {
            return Date.convertToTimeStringInTimezone({ timeString: this.searchParams.datePicker[1], format: 'YYYY-MM-DD hh:mm:ss A' });
        }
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
