<template>
    <div>
        <div class="w-full">
            <div class="default-card export-header w-full flex-row align-content-center justify-content-between" @touchmove.prevent>
                <SubTitle :title="$t('paymentMethods')"></SubTitle>
                <el-button type="success" @click="exportPayMethod">{{ $t('export') }}</el-button>
            </div>
            <div class="line"></div>
            <div class="bg-ffffff">
                <FilterSearch
                    ref="filterSearch"
                    :key="'filterSearch' + searchRandom"
                    typeName="SaleReport"
                    :searchParams="searchParams"
                    :search-loading="searchLoading"
                    @search="searchBtnFun"
                    @reset="resetSearchBtn"
                />
            </div>
            <div class="default-card p-40 w-full mt-16">
                <div class="flex-row align-items-end">
                    <div class="timeTitle">
                        {{ this.$t('paySituation') }} ({{ searchParams.datePicker[0] ? localTimeFormat(searchParams.datePicker[0], 'YYYY-MM-DD hh:mm A') : $t('startDate') }}-{{
                            searchParams.datePicker[1] ? localTimeFormat(searchParams.datePicker[1], 'YYYY-MM-DD hh:mm A') : $t('endDate')
                        }})
                    </div>
                    <span class="table-tip ml-8">({{ this.$t('payTimeStatistics') }})</span>
                </div>
                <el-row>
                    <el-col :sm="24" :md="12">
                        <PayPie :key="random" :data="chartData" v-if="chartData.length > 0" />
                        <div class="no-data" v-else>
                            <img src="@/assets/image/report/nodata.svg" alt="" />
                            {{ $t('noMoreData') }}
                        </div>
                    </el-col>
                    <el-col :sm="24" :md="12" class="flex-row align-items-center">
                        <b-table bordered borderless responsive striped hover show-empty :items="this.chartData" :fields="tableColumns" :tbody-tr-class="rowClass">
                            <template #cell(payChannelName)="{ item }">
                                {{ item.payChannelName }}
                            </template>
                            <template #cell(payNum)="{ item }">
                                {{ item.orderNum }}
                            </template>
                            <template #cell(totalAmount)="{ item }">${{ item.totalAmount }}</template>
                            <template v-slot:empty>
                                <div class="no-data">
                                    <img src="@/assets/image/report/nodata.svg" alt="" />
                                    {{ $t('noMoreData') }}
                                </div>
                            </template>
                        </b-table>
                    </el-col>
                </el-row>
                <div class="timeTitle">{{ this.$t('dailyDisplay') }}</div>
                <PayLine :key="random" :data="resultData" :x-axis-data="xAxisData" />
                <div class="flex-box">
                    <div>
                        <span>{{ this.$t('total') }}</span>
                        <span class="color695AFF pl-8">${{ totals.toFixed(2) }}</span>
                    </div>

                    <div v-for="(item, i) in dayTableColumns" :key="i">
                        <span>{{ item.label }}</span>
                        <span class="color695AFF pl-8">${{ item.total.toFixed(2) }}</span>
                    </div>
                </div>
                <el-table :data="resultData.payTypeInfoReportVOList" style="width: 100%" :header-cell-style="{ background: '#f3f2f7', color: '#606266' }">
                    <el-table-column type="index"></el-table-column>
                    <el-table-column
                        :label="this.$t('dayTime')"
                        sortable
                        min-width="120"
                        :sort-method="
                            (a, b) => {
                                return a.createTime - b.createTime;
                            }
                        "
                    >
                        <template slot-scope="{ row }">
                            {{ localTimeFormat(row.createTime, 'YYYY-MM-DD') }}
                        </template>
                    </el-table-column>
                    <el-table-column v-for="(item, index) in dayTableColumns" :key="index" :label="item.label" sortable min-width="130" :sort-method="(a, b) => dayTableSortMethod(a, b, index)">
                        <template slot-scope="scope">
                            {{ scope.row[item.label] || 0 }}
                        </template>
                    </el-table-column>
                </el-table>
            </div>
        </div>
    </div>
</template>

<script>
import { shortcuts, reportOption } from '../../option';
import { timeCount, localTimeFormat } from '@/utils/time';
import { orderAllStatus } from '@/mixins/orderStatus';
import { mapState } from 'vuex';
import { exportFileFun } from '@/utils/export';
import TextPopoverTips from '@/views/report/components/TextPopoverTips.vue';
import { export_report_pay_type, report_pay } from '@/api/modules/report';
import PayPie from '@/views/report/payment/pay-method/components/PayPie.vue';
import PayLine from '@/views/report/payment/pay-method/components/PayLine.vue';
import FilterSearch from '../../components/FilterSearch.vue';

export default {
    components: {
        TextPopoverTips,
        PayPie,
        PayLine,
        FilterSearch
    },
    data() {
        return {
            showMask: false,
            menuOptions: [...reportOption],
            // 就餐方式
            shortcuts: shortcuts.map((item) => ({
                label: `${this.$t(item.text)}`,
                value: item.value,
                time: item.valueOf()
            })),
            totalText: this.$t('total'),
            storePayText: this.$t('storePay'),
            cardPointText: this.$t('CardPoint'),
            chartData: [],
            resultData: {},
            tableColumns: [
                {
                    key: 'payChannelName',
                    label: this.$t('payType')
                },
                {
                    key: 'payNum',
                    label: this.$t('payNumber')
                },
                {
                    key: 'totalAmount',
                    label: this.$t('payAmount')
                }
            ],
            dayTableColumns: [],
            random: 0,
            xAxisData: [],
            searchParams: {
                datePicker: timeCount(0, 1),
                shortcuts: shortcuts.map((item) => ({
                    label: `${this.$t(item.text)}`,
                    value: item.value,
                    time: item.valueOf()
                })),
                orderWay: [''],
                mealType: [''],
                shortValue: 5
            },
            searchRandom: 0,
            searchLoading: false
        };
    },
    methods: {
        localTimeFormat,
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
                shortValue: 5
            };
            this.searchRandom = Math.random();
            setTimeout(() => {
                this.getPaymentData();
            }, 500);
        },
        searchBtnFun() {
            this.getPaymentData();
        },
        exportPayMethod() {
            const params = {
                startTime: this.startTime,
                endTime: this.endTime,
                orderType: this.searchParams.mealType && this.searchParams.mealType.length ? this.searchParams.mealType.join(',') : '',
                merchantId: this.merchantDetail.merchantId,
                orderChannel: this.searchParams.orderWay && this.searchParams.orderWay.length ? this.searchParams.orderWay.join(',') : ''
            };
            export_report_pay_type(params).then((response) => {
                exportFileFun(response, `${this.$t('paymentMethods')}.xlsx`);
            });
        },
        async getPaymentData() {
            const data = {
                startTime: this.startTime,
                endTime: this.endTime,
                orderType: this.searchParams.mealType && this.searchParams.mealType.length ? this.searchParams.mealType.join(',') : '',
                merchantId: this.merchantDetail.merchantId,
                orderChannel: this.searchParams.orderWay && this.searchParams.orderWay.length ? this.searchParams.orderWay.join(',') : ''
            };
            this.searchLoading = true;
            try {
                const res = await report_pay(data);
                this.getBeforeTime([localTimeFormat(this.searchParams.datePicker[0], 'YYYY-MM-DD'), localTimeFormat(this.searchParams.datePicker[1], 'YYYY-MM-DD')]);
                this.resultData = res.payTypeByDayReport ?? {};
                if (JSON.stringify(this.resultData) != '{}') {
                    this.getTableColumn(this.resultData.payMethodByDayReports);
                    this.initTableValue(this.resultData.payTypeInfoReportVOList);
                } else {
                    this.dayTableColumns = [];
                }
                this.chartData = res.reportPayTypeChartVOList.map((item) => ({
                    ...item,
                    totalAmount: (item.orderAmount / 100).toFixed(2)
                }));
                this.random = Math.random();
            } finally {
                this.searchLoading = false;
            }
        },
        rowClass(item, type) {
            if (!item || type !== 'row') return;
            if (item.payType === 0) return 'bg-695AFF colorFFFFFF';
        },
        //获取table_column
        getTableColumn(datas) {
            if (!datas) {
                return;
            }
            let array = [];
            datas.map((item) => {
                array.push({
                    key: item.payMethodName,
                    label: item.payMethodName,
                    sortable: true,
                    total: 0
                });
            });
            this.dayTableColumns = array;
        },
        //初始化表格数据
        initTableValue(data) {
            this.dayTableColumns.map((target) => {
                data.map((item) => {
                    item.posPayTypeInfoReportListVO.map((obj) => {
                        if (obj.payMethodName === target.key) {
                            this.$set(item, target.key, obj.amount ? (obj.amount / 100).toFixed(2) : 0);
                            target.total += obj.amount ? Number((obj.amount / 100).toFixed(2)) : 0;
                        }
                    });
                });
            });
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
        },
        dayTableSortMethod(a, b, index) {
            let row = this.dayTableColumns[index];
            const targetA = a[row.label] || 0;
            const targetB = b[row.label] || 0;
            return targetA - targetB;
        }
    },
    created() {
        document.documentElement.scrollTop = 0;
        this.$nextTick(() => {
            if (Object.keys(this.$route.params).length > 0) {
                this.searchParams = { ...this.$route.params };
            }
            this.getPaymentData();
        });
    },
    mixins: [orderAllStatus],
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
        },
        totals() {
            let total = 0;
            this.dayTableColumns.map((item) => {
                total += item.total;
            });
            return total;
        }
    }
};
</script>

<style scoped lang="scss">
.no-data {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    width: 100%;
    border-top: none;
    font-size: 14px;
    color: #999999;
    padding: 17px 0;
    img {
        width: 100px;
        height: 100px;
        margin-top: 10px;
    }
}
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
.flex-box {
    display: flex;
    flex-wrap: wrap;
    gap: 20px;
    margin-bottom: 20px;
}
@media screen and (max-width: 750px) {
    .p-40 {
        padding: 20px;
    }
    .timeTitle {
        font-size: 16px;
    }
    .table-tip {
        font-size: 12px;
    }
}
</style>
