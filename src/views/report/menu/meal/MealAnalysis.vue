<template>
    <div>
        <MaskMenu :options="menuOptions" />
        <div class="w-full">
            <div class="default-card export-header w-full flex-row align-content-center justify-content-between" @touchmove.prevent>
                <SubTitle :title="$t('mealAnalysis')" back-router="report"></SubTitle>
                <el-button type="success" @click="exportMealAnalysis">{{ $t('export') }}</el-button>
            </div>
            <div class="line"></div>
            <FilterSearch class="default-card" ref="filterSearch" :key="'filterSearch' + searchRandom" :searchParams="searchParams" @search="searchBtnFun" @reset="resetSearchBtn" />
            <div class="default-card p-40 w-full">
                <div class="flex-row pb-16">
                    <div>
                        <span>{{ this.$t('sumSales') }}</span>
                        <span class="color695AFF pl-8">${{ Number(this.resultData.totalAmount / 100).toFixed(2) }}</span>
                    </div>
                    <div class="pl-20">
                        <span>{{ this.$t('sumSaleQuantity') }}</span>
                        <span class="color695AFF pl-8">{{ this.resultData.totalSaleNum }}</span>
                    </div>
                </div>
                <b-table
                    bordered
                    borderless
                    responsive
                    :items="tableData"
                    :fields="tableColumns"
                    show-empty
                    :sort-by.sync="sortBy"
                    :sort-desc.sync="sortDesc"
                    no-local-sorting
                    no-sort-reset
                    @sort-changed="sortingChanged"
                >
                    <template v-slot:cell(index)="data">
                        {{ data.index + 1 }}
                    </template>
                    <template v-slot:head(unitPrice)="data">
                        <TextPopoverTips :label="data.label" value="cost" text-tips="costTips" />
                    </template>
                    <template v-slot:head(saleNum)="data">
                        <TextPopoverTips :label="data.label" value="mealOrderQuantity" text-tips="mealOrderQuantityTips" />
                    </template>
                    <template v-slot:head(totalAmount)="data">
                        <TextPopoverTips :label="data.label" value="mealSaleAmount" text-tips="mealSaleAmountTips" />
                    </template>
                    <template v-slot:cell(name)="{ item }">
                        <div style="min-width: 100px">
                            <span>{{ item.name }}</span>
                            <b-img v-if="item.isDel !== 1" :id="`meal-${item.mealId}`" src="@/assets/image/report/tips.svg" />
                            <b-popover :target="`meal-${item.mealId}`" triggers="hover" placement="top">
                                <div>
                                    {{ langReplace($t('mealGroupTips'), [item.menuPathName.length]) }}
                                    <div v-for="(item2, index) in item.menuPathName" :key="index">
                                        {{ item2 }}
                                        <br />
                                    </div>
                                </div>
                            </b-popover>
                            <span v-if="item.isDel === 1" class="color999">({{ $t('deleted') }})</span>
                        </div>
                    </template>
                    <template #cell(totalAmount)="{ item }">${{ Number(item.totalAmount / 100).toFixed(2) }}</template>
                    <template #cell(actions)="{ item }">
                        <b-button variant="flat-primary" class="p-0" @click="openDetail(item)">
                            {{ $t('detail') }}
                        </b-button>
                    </template>
                    <template v-slot:empty>
                        <div class="empty-table">{{ $t('noMoreData') }}</div>
                    </template>
                </b-table>
                <div class="table-paganations">
                    <span class="demonstration">{{ langReplace($t('totalRowsText'), String(total)) }}</span>
                    <el-pagination
                        @size-change="paginationFun"
                        @current-change="getSaleMeal"
                        :page-sizes="[10, 25, 50, 100]"
                        :pager-count="5"
                        :current-page.sync="pagination.pageNum"
                        :page-size.sync="pagination.pageSize"
                        background
                        layout="prev, pager, next,sizes"
                        :total="total"
                    ></el-pagination>
                </div>
            </div>
            <MealDetailPopup />
        </div>
    </div>
</template>

<script>
import { shortcuts, reportOption } from '../../option';
import { formatAMPM, timeCount, getDateTimeZone } from '@/utils/time';
import { orderAllStatus } from '@/mixins/orderStatus';
import { mapState } from 'vuex';
import { exportFileFun } from '@/utils/export';
import CardType from '@/views/report/sale/sale-report/components/CardType.vue';
import MealDetailPopup from '@/views/report/components/MealDetailPopup.vue';
import TasteDetailPopup from '@/views/report/components/TasteDetailPopup.vue';
import SaleClassTop from '@/views/report/menu/menu-leader/components/SaleClassTop.vue';
import TasteSaleTop from '@/views/report/menu/menu-leader/components/TasteSaleTop.vue';
import MealSaleTop from '@/views/report/menu/menu-leader/components/MealSaleTop.vue';
import TextPopoverTips from '@/views/report/components/TextPopoverTips.vue';
import { export_report_meal_analysis, report_sale_meal_list } from '@/api/modules/report';
import { langReplace } from '@/utils/tools';
import FilterSearch from '@/views/report/components/FilterSearch.vue';
export default {
    components: {
        FilterSearch,
        TextPopoverTips,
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
            resultData: {},
            menuOptions: [...reportOption],
            // 就餐方式
            shortcuts: shortcuts.map((item) => ({
                label: `${this.$t(item.text)}`,
                value: item.value,
                time: item.getTime()
            })),
            tableData: [],
            tableColumns: [
                {
                    key: 'index',
                    label: '#',
                    thStyle: {
                        width: '40px'
                    }
                },
                {
                    key: 'name',
                    label: this.$t('mealName'),
                    sortable: true
                },
                {
                    key: 'unitPrice',
                    label: this.$t('cost')
                },
                {
                    key: 'saleNum',
                    label: this.$t('saleQuantity'),
                    sortable: true
                },
                {
                    key: 'totalAmount',
                    label: this.$t('saleAmount'),
                    sortable: true
                },
                {
                    key: 'actions',
                    label: this.$t('actions'),
                    thStyle: {
                        width: '150px'
                    }
                }
            ],
            sortBy: 'totalAmount',
            //默认降序
            sortDesc: true,
            orderBy: 'totalAmount desc',
            pagination: {
                pageNum: 1,
                pageSize: 10
            },
            total: 0,
            searchParams: {
                datePicker: timeCount(0, 1),
                shortcuts: shortcuts.map((item) => ({
                    label: `${this.$t(item.text)}`,
                    value: item.value,
                    time: item.getTime()
                })),
                orderWay: [''],
                mealType: [''],
                normalInputList: [{ key: 'keyword', label: 'mealName', value: '', placeholder: 'placeholder.inputMealName' }]
            },
            searchRandom: 0
        };
    },
    methods: {
        langReplace,
        formatAMPM,
        resetSearchBtn() {
            this.sortBy = 'totalAmount';
            this.sortDesc = true;
            this.orderBy = 'totalAmount desc';
            (this.searchParams = {
                datePicker: timeCount(0, 1),
                shortcuts: shortcuts.map((item) => ({
                    label: `${this.$t(item.text)}`,
                    value: item.value,
                    time: item.getTime()
                })),
                orderWay: [''],
                mealType: [''],
                normalInputList: [{ key: 'keyword', label: 'mealName', value: '', placeholder: 'placeholder.inputMealName' }]
            }),
                (this.searchRandom = Math.random());
            setTimeout(() => {
                this.getSaleMeal();
            }, 500);
        },
        searchBtnFun() {
            //当清空时间选择框后，点击搜索赋予选择框初始时间
            this.pagination.pageNum = 1;
            this.getSaleMeal();
        },
        exportMealAnalysis() {
            const params = {
                startTime: this.startTime,
                endTime: this.endTime,
                orderType: this.searchParams.mealType && this.searchParams.mealType.length ? this.searchParams.mealType.join(',') : '',
                merchantId: this.merchantDetail.merchantId,
                orderChannel: this.searchParams.orderWay && this.searchParams.orderWay.length ? this.searchParams.orderWay.join(',') : '',
                keyword: this.keyword
            };
            export_report_meal_analysis(params).then((response) => {
                exportFileFun(response, `${this.$t('mealAnalysis')}.xlsx`);
            });
        },
        getSaleMeal() {
            const data = {
                startTime: this.startTime,
                endTime: this.endTime,
                orderType: this.searchParams.mealType && this.searchParams.mealType.length ? this.searchParams.mealType.join(',') : '',
                merchantId: this.merchantDetail.merchantId,
                orderChannel: this.searchParams.orderWay && this.searchParams.orderWay.length ? this.searchParams.orderWay.join(',') : '',
                keyword: this.keyword,
                orderBy: this.orderBy,
                pageVO: this.pagination
            };
            report_sale_meal_list(data).then((res) => {
                this.resultData = res;
                this.tableData = res.mealReportPage.list;
                this.total = res.mealReportPage.total;
            });
        },
        paginationFun(val, a) {
            this.pagination.pageNum = 1;
            this.getSaleMeal();
        },
        openDetail(item) {
            this.$store.commit('report/SET_MEAL_DETAIL', {
                visible: true,
                mealId: item.mealId,
                orderType: this.searchParams.mealType && this.searchParams.mealType.length ? this.searchParams.mealType.join(',') : '',
                merchantId: this.merchantDetail.merchantId,
                orderChannel: this.searchParams.orderWay && this.searchParams.orderWay.length ? this.searchParams.orderWay.join(',') : '',
                startTime: this.startTime,
                endTime: this.endTime
            });
        },
        //当表格排序发生更改时触发
        sortingChanged(ctx) {
            if (ctx.sortDesc) this.orderBy = ctx.sortBy + ' desc';
            if (!ctx.sortDesc) this.orderBy = ctx.sortBy + ' asc';
            this.getSaleMeal();
        }
    },
    created() {
        this.$nextTick(() => {
            this.getSaleMeal();
        });
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        startTime() {
            return getDateTimeZone(this.searchParams.datePicker[0]);
        },
        endTime() {
            return getDateTimeZone(this.searchParams.datePicker[1]);
        },
        mealtype() {
            let obj = this.newMealTypeOptions.find((item) => item.label === this.mealType.label);
            return obj?.value || '';
        },
        keyword() {
            return this.searchParams.normalInputList.filter((item) => item.key == 'keyword')[0]?.value;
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

.flex-box {
    display: flex;
    flex-wrap: wrap;
}

.table-tip {
    font-size: 14px;
    font-style: normal;
    font-weight: 400;
    line-height: normal;
    color: #666;
}

.table-paganations {
    display: flex;
    justify-content: space-between;
    padding: 0 30px;

    .demonstration {
        color: #999999;
    }

    ::v-deep .el-pager li {
        border-radius: 50%;
    }

    ::v-deep .el-pagination.is-background .btn-prev {
        border-radius: 40%;
    }

    ::v-deep .el-pagination.is-background .btn-next {
        border-radius: 40%;
    }
}

@media screen and (max-width: 576px) {
    .p-40 {
        padding: 20px;
    }
    .table-title {
        font-size: 16px;
    }
    .table-paganations {
        padding: 0;
        align-items: center;
        flex-wrap: wrap;
        flex-direction: column;
        gap: 10px;
        .demonstration {
            font-size: 13px;
        }
        ::v-deep .el-pagination__sizes {
            display: flex !important;
            margin-top: 10px;
            justify-content: center;
        }
    }
}
</style>
