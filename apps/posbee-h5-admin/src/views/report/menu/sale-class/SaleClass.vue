<template>
    <div>
        <div class="w-full">
            <div class="default-card export-header w-full flex-row align-content-center justify-content-between" @touchmove.prevent>
                <SubTitle :title="$t('analysisSaleClass')"></SubTitle>
                <el-button type="success" @click="exportSaleClassAnalysis">{{ $t('export') }}</el-button>
            </div>
            <div class="line"></div>
            <FilterSearch
                class="default-card"
                ref="filterSearch"
                :key="'filterSearch' + searchRandom"
                :searchParams="searchParams"
                :search-loading="searchLoading"
                @search="searchBtnFun"
                @reset="resetSearchBtn"
            />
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
                    striped
                    hover
                    :items="tableData"
                    :fields="tableColumns"
                    show-empty
                    :sort-by.sync="sortBy"
                    :sort-desc.sync="sortDesc"
                    no-local-sorting
                    @sort-changed="sortingChanged"
                >
                    <template v-slot:cell(index)="data">
                        {{ data.index + 1 }}
                    </template>
                    <template v-slot:cell(name)="{ item }">
                        <div>
                            {{ item.name }}
                            <span v-if="item.isDelete === 1" class="color999">({{ $t('deleted') }})</span>
                        </div>
                    </template>
                    <template v-slot:head(saleNum)="data">
                        <TextPopoverTips :label="data.label" value="saleClassQuantity" text-tips="mealOrderQuantityTips" />
                    </template>
                    <template v-slot:head(totalAmount)="data">
                        <TextPopoverTips :label="data.label" value="saleClassAmount" text-tips="mealSaleAmountTips" />
                    </template>
                    <template #cell(totalAmount)="{ item }">${{ Number(item.totalAmount / 100).toFixed(2) }}</template>
                    <template v-slot:empty>
                        <div class="empty-table">{{ $t('noMoreData') }}</div>
                    </template>
                </b-table>
                <Pagination :tableData="tableData" :totalRows="total" @pagination="paginationFun" />
            </div>
        </div>
    </div>
</template>

<script>
import { shortcuts, reportOption } from '../../option';
import { timeCount } from '@/utils/time';
import { orderAllStatus } from '@/mixins/orderStatus';
import { mapState } from 'vuex';
import { exportFileFun } from '@/utils/export';
import TextPopoverTips from '@/views/report/components/TextPopoverTips.vue';
import { export_report_sale_class_analysis, report_sale_class_list } from '@/api/modules/report';
import ShortcutDatePicker from '@/views/report/components/ShortcutDatePicker.vue';
import FilterSearch from '@/views/report/components/FilterSearch.vue';
export default {
    components: {
        ShortcutDatePicker,
        TextPopoverTips,
        FilterSearch
    },
    mixins: [orderAllStatus],
    data() {
        return {
            showMask: false,
            resultData: {},
            menuOptions: [...reportOption],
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
                shortValue: 0,
                normalInputList: [{ key: 'keyword', label: 'saleClass', value: '', placeholder: 'enterScaleName' }]
            },
            searchRandom: 0,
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
                    label: this.$t('saleClassName'),
                    sortable: true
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
            searchLoading: false
        };
    },
    methods: {
        resetSearchBtn() {
            this.sortBy = 'totalAmount';
            this.sortDesc = true;
            this.orderBy = 'totalAmount desc';
            (this.searchParams = {
                datePicker: timeCount(0, 1),
                shortcuts: shortcuts.map((item) => ({
                    label: `${this.$t(item.text)}`,
                    value: item.value,
                    time: item.valueOf()
                })),
                orderWay: [''],
                mealType: [''],
                operatorId: '',
                shortValue: 0,
                normalInputList: [{ key: 'keyword', label: 'saleClass', value: '', placeholder: 'enterScaleName' }]
            }),
                (this.searchRandom = Math.random());
            setTimeout(() => {
                this.getSaleClass();
            }, 500);
        },
        searchBtnFun() {
            this.pagination.pageNum = 1;
            this.getSaleClass();
        },
        exportSaleClassAnalysis() {
            const params = {
                startTime: this.startTime,
                endTime: this.endTime,
                orderType: this.searchParams.mealType && this.searchParams.mealType.length ? this.searchParams.mealType.join(',') : '',
                orderChannel: this.searchParams.orderWay && this.searchParams.orderWay.length ? this.searchParams.orderWay.join(',') : '',
                merchantId: this.merchantDetail.merchantId,
                operatorId: this.searchParams.operatorId,
                keyword: this.keyword,
                operatorUsername: this.$refs.filterSearch.waiterList.find((item) => item.accountId == this.searchParams.operatorId)?.nickName ?? $t('all')
            };
            export_report_sale_class_analysis(params).then((response) => {
                exportFileFun(response, `${this.$t('analysisSaleClass')}.xlsx`);
            });
        },
        async getSaleClass() {
            const data = {
                startTime: this.startTime,
                endTime: this.endTime,
                orderType: this.searchParams.mealType && this.searchParams.mealType.length ? this.searchParams.mealType.join(',') : '',
                orderChannel: this.searchParams.orderWay && this.searchParams.orderWay.length ? this.searchParams.orderWay.join(',') : '',
                merchantId: this.merchantDetail.merchantId,
                operatorId: this.searchParams.operatorId,
                keyword: this.keyword,
                orderBy: this.orderBy,
                pageVO: this.pagination
            };
            this.searchLoading = true;
            try {
                const res = await report_sale_class_list(data);
                this.resultData = res;
                this.tableData = res.reportSaleClassAnalysisList.list;
                this.total = res.reportSaleClassAnalysisList.total;
            } finally {
                this.searchLoading = false;
            }
        },
        paginationFun(val) {
            this.pagination = val;
            this.getSaleClass();
        },
        //当表格排序发生更改时触发
        sortingChanged(ctx) {
            if (ctx.sortDesc) this.orderBy = ctx.sortBy + ' desc';
            if (!ctx.sortDesc) this.orderBy = ctx.sortBy + ' asc';
            this.getSaleClass();
        }
    },
    created() {
        this.$nextTick(() => {
            if (Object.keys(this.$route.params).length > 0) {
                this.searchParams = { ...this.searchParams, ...this.$route.params };
            }
            this.getSaleClass();
        });
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        startTime() {
            return Date.convertToTimeStringInTimezone({ timeString: this.searchParams.datePicker[0], format: 'YYYY-MM-DD hh:mm:ss A' });
        },
        endTime() {
            return Date.convertToTimeStringInTimezone({ timeString: this.searchParams.datePicker[1], format: 'YYYY-MM-DD hh:mm:ss A' });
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
@media screen and (max-width: 750px) {
    .p-40 {
        padding: 20px;
    }
    .table-title {
        font-size: 16px;
    }
}
</style>
