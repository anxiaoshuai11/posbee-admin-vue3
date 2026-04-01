<template>
    <div>
        <div class="w-full">
            <div class="default-card export-header w-full flex-row align-content-center justify-content-between" @touchmove.prevent>
                <SubTitle :title="$t('analysisTaste')"></SubTitle>
                <el-button type="success" @click="exportTasteAnalysis">{{ $t('export') }}</el-button>
            </div>
            <div class="line"></div>
            <FilterSearch
                class="default-card"
                ref="filterSearch"
                :key="'filterSearch' + searchRandom"
                typeName="SaleReport"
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
                    no-sort-reset
                    @sort-changed="sortingChanged"
                >
                    <template v-slot:cell(index)="data">
                        {{ data.index + 1 }}
                    </template>
                    <template v-slot:cell(groupName)="{ item }">
                        <div>
                            {{ item.groupName }}
                            <span v-if="item.groupIsDel === 1" class="color999">({{ deleteText }})</span>
                        </div>
                    </template>
                    <template v-slot:cell(optionName)="{ item }">
                        <div>
                            {{ item.optionName }}
                            <span v-if="item.optionIsDel === 1" class="color999">({{ deleteText }})</span>
                        </div>
                    </template>
                    <template v-slot:head(unitPrice)="data">
                        <TextPopoverTips :label="data.label" value="cost" text-tips="costTips" />
                    </template>
                    <template #cell(unitPrice)="{ item }">${{ Number(item.unitPrice / 100).toFixed(2) }}</template>
                    <template v-slot:head(saleNum)="data">
                        <TextPopoverTips :label="data.label" value="tasteOrderQuantity" text-tips="tasteOrderQuantityTips" />
                    </template>
                    <template v-slot:head(totalAmount)="data">
                        <TextPopoverTips :label="data.label" value="tasteSaleAmount" text-tips="tasteSaleAmountTips" />
                    </template>
                    <template #cell(totalAmount)="{ item }">${{ Number(item.totalAmount / 100).toFixed(2) }}</template>
                    <template #cell(actions)="{ item }">
                        <b-button variant="flat-primary" class="p-0" @click="openDetail(item)">{{ $t('detail') }}</b-button>
                    </template>
                    <template v-slot:empty>
                        <div class="empty-table">{{ $t('noMoreData') }}</div>
                    </template>
                </b-table>
                <div class="table-paganations">
                    <span class="demonstration">{{ langReplace($t('totalRowsText'), String(total)) }}</span>
                    <el-pagination
                        @size-change="paginationFun"
                        @current-change="getTasteList"
                        :pager-count="5"
                        :page-sizes="[10, 25, 50, 100]"
                        :current-page.sync="pagination.pageNum"
                        :page-size.sync="pagination.pageSize"
                        background
                        layout="  prev, pager, next,sizes"
                        :total="total"
                    ></el-pagination>
                </div>
            </div>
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
import TasteDetailPopup from '@/views/report/components/TasteDetailPopup.vue';
import TextPopoverTips from '@/views/report/components/TextPopoverTips.vue';
import { export_report_taste_analysis, report_sale_taste_list } from '@/api/modules/report';
import FilterSearch from '@/views/report/components/FilterSearch.vue';
export default {
    components: {
        TextPopoverTips,
        TasteDetailPopup,
        FilterSearch
    },
    data() {
        return {
            showMask: false,
            resultData: {},
            menuOptions: [...reportOption],
            // 就餐方式
            tableData: [],
            deleteText: this.$t('deleted'),
            tableColumns: [
                {
                    key: 'index',
                    label: '#',
                    thStyle: {
                        width: '40px'
                    }
                },
                {
                    key: 'optionName',
                    label: this.$t('tasteOptionsName'),
                    sortable: true
                },
                {
                    key: 'groupName',
                    label: this.$t('chargeName'),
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
                    label: this.$t('actions')
                }
            ],
            sortBy: 'totalAmount',
            //默认降序
            sortDesc: true,
            orders: [
                {
                    column: 'totalAmount',
                    asc: false
                }
            ],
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
                    time: item.valueOf()
                })),
                orderWay: [''],
                mealType: [''],
                operatorId: '',
                shortValue: 0,
                normalInputList: [
                    { key: 'optionName', label: 'tasteOptionsName', value: '', placeholder: 'placeholder.tasteOptionsName' },
                    { key: 'groupName', label: 'chargeName', value: '', placeholder: 'placeholder.inputchargeName' }
                ]
            },
            searchRandom: 0,
            searchLoading: false
        };
    },
    methods: {
        resetSearchBtn() {
            this.sortBy = 'totalAmount';
            this.sortDesc = true;
            this.orders = [
                {
                    column: 'totalAmount',
                    asc: false
                }
            ];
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
                normalInputList: [
                    { key: 'optionName', label: 'tasteOptionsName', value: '', placeholder: 'placeholder.tasteOptionsName' },
                    { key: 'groupName', label: 'chargeName', value: '', placeholder: 'placeholder.inputchargeName' }
                ]
            }),
                (this.searchRandom = Math.random());
            this.getTasteList();
        },
        searchBtnFun() {
            //当清空时间选择框后，点击搜索赋予选择框初始时间
            this.pagination.pageNum = 1;
            this.getTasteList();
        },
        exportTasteAnalysis() {
            const params = {
                startTime: this.startTime,
                endTime: this.endTime,
                orderType: this.searchParams.mealType && this.searchParams.mealType.length ? this.searchParams.mealType.join(',') : '',
                merchantId: this.merchantDetail.merchantId,
                orderChannel: this.searchParams.orderWay && this.searchParams.orderWay.length ? this.searchParams.orderWay.join(',') : '',
                groupName: this.groupName,
                operatorId: this.searchParams.operatorId,
                optionName: this.optionName,
                operatorUsername: this.$refs.filterSearch.waiterList.find((item) => item.accountId == this.searchParams.operatorId)?.nickName ?? $t('all')
            };
            export_report_taste_analysis(params).then((response) => {
                exportFileFun(response, `${this.$t('analysisTaste')}.xlsx`);
            });
        },
        async getTasteList() {
            const data = {
                startTime: this.startTime,
                endTime: this.endTime,
                orderType: this.searchParams.mealType && this.searchParams.mealType.length ? this.searchParams.mealType.join(',') : '',
                merchantId: this.merchantDetail.merchantId,
                orderChannel: this.searchParams.orderWay && this.searchParams.orderWay.length ? this.searchParams.orderWay.join(',') : '',
                groupName: this.groupName,
                orders: this.orders,
                pageVO: this.pagination,
                operatorId: this.searchParams.operatorId,
                optionName: this.optionName
            };
            this.searchLoading = true;
            try {
                const res = await report_sale_taste_list(data);
                this.resultData = res;
                this.tableData = res.reportModifierAnalysisList.list;
                this.total = res.reportModifierAnalysisList.total;
            } finally {
                this.searchLoading = false;
            }
        },
        paginationFun(val, a) {
            this.pagination.pageNum = 1;
            this.getTasteList();
        },
        openDetail(item) {
            this.$store.commit('report/SET_TASTE_DETAIL', {
                visible: true,
                optionId: item.optionId,
                orderType: this.searchParams.mealType && this.searchParams.mealType.length ? this.searchParams.mealType.join(',') : '',
                orderChannel: this.searchParams.orderWay && this.searchParams.orderWay.length ? this.searchParams.orderWay.join(',') : '',
                startTime: this.startTime,
                endTime: this.endTime
            });
        },
        //当表格排序发生更改时触发
        sortingChanged(ctx) {
            this.orders = [
                {
                    column: ctx.sortBy,
                    asc: !ctx.sortDesc
                }
            ];
            this.getTasteList();
        }
    },
    created() {
        this.$nextTick(() => {
            if (Object.keys(this.$route.params).length > 0) {
                this.searchParams = { ...this.searchParams, ...this.$route.params };
            }
            this.getTasteList();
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
        optionName() {
            return this.searchParams.normalInputList.filter((item) => item.key == 'optionName')[0]?.value;
        },
        groupName() {
            return this.searchParams.normalInputList.filter((item) => item.key == 'groupName')[0]?.value;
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
@media screen and (max-width: 750px) {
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
