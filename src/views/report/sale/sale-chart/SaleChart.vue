<template>
    <div>
        <div class="w-full">
            <div class="default-card export-header w-full flex-row align-content-center justify-content-between" @touchmove.prevent>
                <SubTitle :title="$t('salesChart')" back-router="report"></SubTitle>
                <el-button type="success" @click="exportSaleChart">{{ $t('export') }}</el-button>
            </div>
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
        <div class="default-card min-h-420 mt-16 p-40">
            <div>
                <span class="table-title">
                    <span>{{ searchParams.datePicker[0] ? localTimeFormat(searchParams.datePicker[0], 'YYYY/MM/DD') : $t('startDate') }}</span>
                    <span>-</span>
                    <span>{{ searchParams.datePicker[1] ? localTimeFormat(searchParams.datePicker[1], 'YYYY/MM/DD') : $t('endDate') }}</span>
                </span>
                <span class="table-title px-12">{{ this.$t('orderingSituation') }}</span>
                <span>({{ this.$t('orderTimeStatistics') }})</span>
            </div>
            <ColumnAndLine :key="this.random" :data="this.chartData" :x-axis-data="this.xAxisData" />
            <div class="table-title">{{ this.$t('saleList') }}</div>
            <div class="flex-row py-12">
                <div>
                    <span>{{ this.$t('sumSales') }}</span>
                    <span class="color695AFF pl-8">{{ dealPrice(this.resultData.totalAmount) }}</span>
                </div>
                <div class="px-20">
                    <span>{{ this.$t('taxNetSales') }}</span>
                    <span class="color695AFF pl-8">{{ dealPrice(this.resultData.totalSalesIncludingTax) }}</span>
                </div>
                <div class="px-20">
                    <span>{{ this.$t('validOrder') }}</span>
                    <span class="color695AFF pl-8">{{ this.resultData.totalOrderNum }}</span>
                </div>
                <div>
                    <span>{{ this.$t('reallyAmount') }}</span>
                    <span class="color695AFF pl-8">{{ dealPrice(this.resultData.amountCollected) }}</span>
                </div>
            </div>
            <b-table responsive :no-border-collapse="false" style="position: relative; z-index: 1" :items="tableData" :fields="tableColumns" show-empty>
                <template #cell(time)="{ item }">
                    <div style="width: 90px">
                        {{ Date.intlDateTimeFormat({ timestamp: item.orderDay, format: 'YYYY-MM-DD' }) }}
                    </div>
                </template>
                <template v-slot:head(orderNum)="data">
                    <TextPopoverTips :label="data.label" value="validOrderTips" text-tips="validOrderTips" />
                </template>
                <!-- <template v-slot:head(saleNum)="data">
                    <TextPopoverTips :label="data.label" value="saleQuantity" text-tips="chartSaleQuantityTips" />
                </template> -->
                <template v-slot:head(totalAmount)="data">
                    <TextPopoverTips :label="data.label" value="orderAmount" text-tips="totalAmountTips" />
                </template>
                <template #cell(totalAmount)="{ item }">{{ dealPrice(item.totalAmount) }}</template>
                <template #cell(discountAmount)="{ item }">{{ dealPrice(item.discountAmount) }}</template>
                <template #cell(refundAmount)="{ item }">{{ dealPrice(item.refundAmount) }}</template>
                <template #cell(netSalesFee)="{ item }">{{ dealPrice(item.netSalesFee) }}</template>
                <template #cell(taxAmount)="{ item }">{{ dealPrice(item.taxAmount) }}</template>
                <template #cell(salesIncludingTax)="{ item }">{{ dealPrice(item.salesIncludingTax) }}</template>
                <template #cell(transactionFee)="{ item }">{{ dealPrice(item.transactionFee) }}</template>
                <template #cell(tipFee)="{ item }">{{ dealPrice(item.tipFee) }}</template>
                <template #cell(tipGPrice)="{ item }">{{ dealPrice(item.tipGPrice) }}</template>
                <template #cell(boxFee)="{ item }">{{ dealPrice(item.boxFee) }}</template>
                <template #cell(deliveryFee)="{ item }">{{ dealPrice(item.deliveryFee) }}</template>
                <template #cell(serviceFee)="{ item }">{{ dealPrice(item.serviceFee) }}</template>
                <template #cell(conFee)="{ item }">{{ dealPrice(item.conFee) }}</template>
                <template #cell(giftCardPaymentTotal)="{ item }">{{ dealPrice(item.giftCardPaymentTotal) }}</template>
                <template #cell(hisOrderAmount)="{ item }">{{ dealPrice(item.hisOrderAmount) }}</template>
                <template #cell(amountCollected)="{ item }">{{ dealPrice(item.amountCollected) }}</template>
                <template v-slot:empty>
                    <div class="empty-table">{{ $t('noMoreData') }}</div>
                </template>
            </b-table>
            <!-- <Pagination :tableData="tableData" :totalRows="total" @pagination="paginationFun" /> -->
            <div class="table-paganations">
                <span class="demonstration">{{ langReplace($t('totalRowsText'), String(total)) }}</span>
                <el-pagination
                    @size-change="paginationFun"
                    @current-change="getSaleChart"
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
    </div>
</template>

<script>
import { shortcuts, reportOption } from '../../option';
import { orderAllStatus } from '@/mixins/orderStatus';
import { mapState } from 'vuex';
import { export_report_sale_chart, report_sale_chart } from '@/api/modules/report';
import { exportFileFun } from '@/utils/export';
import { timeCount, localTimeFormat } from '@/utils/time';
import ColumnAndLine from './components/ColumnAndLine.vue';
import TextPopoverTips from '@/views/report/components/TextPopoverTips.vue';
import FilterSearch from '@/views/report/components/FilterSearch.vue';
import { dealPrice } from '@/utils/calculate.js';
export default {
    components: {
        TextPopoverTips,
        ColumnAndLine,
        FilterSearch
    },
    mixins: [orderAllStatus],
    data() {
        return {
            showMask: false,
            menuOptions: [...reportOption],
            resultData: {},
            tableColumns: [
                {
                    key: 'time',
                    label: this.$t('dayTime'),
                    stickyColumn: true,
                    variant: 'info'
                },
                {
                    key: 'orderNum',
                    label: this.$t('validOrder')
                },
                // {
                //     key: 'saleNum',
                //     label: this.$t('saleQuantity')
                // },
                {
                    key: 'totalAmount',
                    label: this.$t('sumSales')
                },
                {
                    key: 'discountAmount',
                    label: this.$t('totalAccount')
                },
                {
                    key: 'refundAmount',
                    label: this.$t('refundTotal')
                },
                {
                    key: 'netSalesFee',
                    label: this.$t('netSales')
                },
                {
                    key: 'taxAmount',
                    label: this.$t('tax')
                },
                {
                    key: 'salesIncludingTax',
                    label: this.$t('taxNetSales')
                },
                {
                    key: 'transactionFee',
                    label: this.$t('cardFee')
                },
                {
                    key: 'tipFee',
                    label: this.$t('tip')
                },
                {
                    key: 'tipGPrice',
                    label: this.$t('gratuity')
                },
                {
                    key: 'boxFee',
                    label: this.$t('package')
                },
                {
                    key: 'deliveryFee',
                    label: this.$t('deliveryFee')
                },
                {
                    key: 'serviceFee',
                    label: this.$t('serviceCharge')
                },
                {
                    key: 'conFee',
                    label: this.$t('platformFee')
                },
                {
                    key: 'giftCardPaymentTotal',
                    label: this.$t('giftCard')
                },
                {
                    key: 'hisOrderAmount',
                    label: this.$t('historyOrder')
                },
                {
                    key: 'amountCollected',
                    label: this.$t('reallyAmount')
                }
            ],
            // 就餐方式
            mealType: { label: this.$t('all') },
            orderBy: '',
            pagination: {
                pageNum: 1,
                pageSize: 10
            },
            total: 0,
            tableData: [],
            xAxisData: [],
            random: 0,
            chartData: [],
            searchParams: {
                datePicker: timeCount(0, 1),
                shortcuts: shortcuts
                    .filter((item) => item.text === 'mouth' || item.text === 'lastMouth' || item.text === 'diy')
                    .map((item) => ({
                        label: `${this.$t(item.text)}`,
                        value: item.value,
                        time: item.valueOf()
                    })),
                orderWay: [''],
                mealType: [''],
                shortValue: 0
            },
            searchRandom: 0,
            searchLoading: false
        };
    },
    methods: {
        dealPrice,
        localTimeFormat,
        getNowMouth() {
            const nowMonth = new Date().getMonth(); // 当前月
            const nowYear = new Date().getFullYear(); // 当前年
            const start = new Date(nowYear, nowMonth, 1);
            const end = new Date(nowYear, nowMonth + 1, 0);
            end.setHours(23, 59, 59, 999);
            return [start, end];
        },
        exportSaleChart() {
            const params = {
                startTime: this.startTime,
                endTime: this.endTime,
                orderType: this.searchParams.mealType && this.searchParams.mealType.length ? this.searchParams.mealType.join(',') : '',
                merchantId: this.merchantDetail.merchantId,
                orderChannel: this.searchParams.orderWay && this.searchParams.orderWay.length ? this.searchParams.orderWay.join(',') : ''
            };
            export_report_sale_chart(params).then((response) => {
                exportFileFun(response, `${this.$t('salesChart')}.xlsx`);
            });
        },
        paginationFun(val, a) {
            this.pagination.pageNum = 1;
            this.getSaleChart();
        },
        async getSaleChart() {
            const data = {
                startTime: this.startTime,
                endTime: this.endTime,
                orderType: this.searchParams.mealType && this.searchParams.mealType.length ? this.searchParams.mealType.join(',') : '',
                merchantId: this.merchantDetail.merchantId,
                orderChannel: this.searchParams.orderWay && this.searchParams.orderWay.length ? this.searchParams.orderWay.join(',') : ''
            };
            // 不分页获取全部数据渲染图表
            this.searchLoading = true;
            try {
                const [chartRes, tableRes] = await Promise.all([report_sale_chart(data), report_sale_chart({ ...data, pageVO: this.pagination })]);
                this.chartData = chartRes.saleChartInfoVOList?.list.map((item) => ({
                    ...item,
                    time: Date.localTimeFormat(item.orderDay, 'YYYY-MM-DD'),
                    totalAmount: (item.totalAmount / 100).toFixed(2),
                    amountCollected: (item.amountCollected / 100).toFixed(2),
                    salesIncludingTax: (item.salesIncludingTax / 100).toFixed(2)
                }));
                this.getBeforeTime([localTimeFormat(this.searchParams.datePicker[0], 'YYYY-MM-DD'), localTimeFormat(this.searchParams.datePicker[1], 'YYYY-MM-DD')]);
                this.random = Math.random();
                this.resultData = tableRes;
                this.getTableData();
                this.total = tableRes.saleChartInfoVOList.total;
            } finally {
                this.searchLoading = false;
            }
        },
        searchBtnFun() {
            this.pagination.pageNum = 1;
            //当清空时间选择框后，点击搜索赋予选择框初始时间
            this.getSaleChart();
        },
        resetSearchBtn() {
            this.searchParams = {
                datePicker: timeCount(0, 1),
                shortcuts: shortcuts
                    .filter((item) => item.text === 'mouth' || item.text === 'lastMouth' || item.text === 'diy')
                    .map((item) => ({
                        label: `${this.$t(item.text)}`,
                        value: item.value,
                        time: item.valueOf()
                    })),
                orderWay: [''],
                mealType: [''],
                shortValue: 0
            };
            this.searchRandom = Math.random();
            this.mealType = { label: this.$t('all') };
            this.pagination = {
                pageNum: 1,
                pageSize: 10
            };
            this.getSaleChart();
        },
        getTableData() {
            this.tableData = this.resultData.saleChartInfoVOList?.list;
        },
        // value为日期数组，例 ["2022-12-13","2022-12-20"]
        getBeforeTime(value) {
            let arr = [];
            let str_b = value[0].split('-');
            let str_e = value[1].split('-');
            let date_b = new Date();
            date_b.setFullYear(str_b[0], str_b[1] - 1, str_b[2]);
            let date_e = new Date();
            date_e.setFullYear(str_e[0], str_e[1] - 1, str_e[2]);
            let unixDb = date_b.getTime() - 24 * 60 * 60 * 1000;
            let unixDe = date_e.getTime() - 24 * 60 * 60 * 1000;
            for (let j = unixDb; j <= unixDe; ) {
                j = j + 24 * 60 * 60 * 1000;
                arr.push(localTimeFormat(new Date(parseInt(j)).getTime(), 'YYYY-MM-DD'));
            }
            this.xAxisData = [...arr];
        }
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        startTime() {
            return Date.convertToTimeStringInTimezone({ timeString: this.searchParams.datePicker[0], format: 'YYYY-MM-DD hh:mm:ss A' });
        },
        endTime() {
            return Date.convertToTimeStringInTimezone({ timeString: this.searchParams.datePicker[1], format: 'YYYY-MM-DD hh:mm:ss A' });
        },
        mealtype() {
            let obj = this.newMealTypeOptions.find((item) => item.label === this.mealType.label);
            return obj?.value || '';
        }
    },
    created() {
        this.$nextTick(() => {
            this.getSaleChart();
        });
    }
};
</script>

<style scoped lang="scss">
::v-deep .b-table-sticky-column {
    z-index: 999 !important;
}
.flex-box {
    display: flex;
    flex-wrap: wrap;
}

.table-title {
    font-size: 20px;
    font-style: normal;
    font-weight: 700;
    line-height: normal;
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
