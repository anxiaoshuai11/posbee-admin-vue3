<template>
    <div>
        <MaskMenu :options="menuOptions"/>
        <div class="w-full">
            <div class="default-card p-md-40 p-lg-20 w-full flex-row align-content-center justify-content-between">
                <SubTitle :title="$t('salesChart')" back-router="report"></SubTitle>
                <el-button type="success" @click="exportSaleChart">{{ $t('export') }}</el-button>
            </div>
        </div>
        <div class="line"></div>
        <div class="default-card">
            <b-form class="px-40 pt-20">
                <b-row>
                    <b-col cols="12" xl="7" lg="9" md="12">
                        <!--时间-->
                        <b-form-group :label="$t('dayTime')" label-for="input-default" class="xs-dis-none">
                            <ShortcutDatePicker ref="shortcutDatePicker" :date-picker.sync="datePicker" :shortcuts="shortcuts"/>
                        </b-form-group>
                    </b-col>
                    <b-col xl="2" lg="3" md="6">
                        <!--就餐方式-->
                        <b-form-group :label="$t('eatWay')" label-for="input-default">
                            <v-select v-model="mealType" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                                      label="label"
                                      :options="mealTypeOPtions" :clearable="false"
                            />
                        </b-form-group>
                    </b-col>
                    <b-col xl="3" lg="12" md="6" sm="12">
                        <div class="d-flex flex-row justify-content-end mt-20 mb-1">
                            <!--查询-->
                            <b-button v-ripple.400="'rgba(255, 255, 255, 0.15)'" variant="primary" class="px-24"
                                      @click="searchBtnFun"
                            >
                                {{ $t('query') }}
                            </b-button>
                            <!--重置-->
                            <b-button class="resetBtn cancel-btn ml-16 px-24" @click="resetSearchBtn"
                                      variant="outline-primary"
                            >{{
                                    $t('reset')
                                }}
                            </b-button>
                        </div>
                    </b-col>
                </b-row>
            </b-form>
        </div>
        <div class="default-card min-h-420 mt-16 p-40">
            <div>
                <span class="table-title">
                    <span>{{ datePicker[0] ? noZoneFormatAMPM(datePicker[0], 'yyyy/MM/dd') : $t('startDate') }}</span>
                    <span>-</span>
                    <span>{{ datePicker[1] ? noZoneFormatAMPM(datePicker[1], 'yyyy/MM/dd') : $t('endDate')}}</span>
                </span>
                <span class="table-title px-12">{{ this.$t('orderingSituation') }}</span>
                <span>({{ this.$t('orderTimeStatistics') }})</span>
            </div>
            <ColumnAndLine :key="this.random" :data="this.chartData"
                           :x-axis-data="this.xAxisData"
            />
            <div class="table-title">{{ this.$t('saleList') }}</div>
            <div class="flex-row py-12">
                <div>
                    <span>{{ this.$t('sumOrderAmount') }}</span>
                    <span class="color695AFF pl-8">${{ Number(this.resultData.totalAmount/100).toFixed(2) }}</span>
                </div>
                <div class="px-20">
                    <span>{{ this.$t('sumOrderQuantity') }}</span>
                    <span class="color695AFF pl-8">{{ this.resultData.totalOrderNum }}</span>
                </div>
                <div>
                    <span>{{ this.$t('sumSaleQuantity') }}</span>
                    <span class="color695AFF pl-8">{{ this.resultData.totalSaleNum }}</span>
                </div>
            </div>
            <b-table bordered borderless fixed striped hover :items="tableData" :fields="tableColumns" show-empty>
                <template v-slot:head(orderNum)="data">
                    <TextPopoverTips :label="data.label" value="mealOrderQuantity" text-tips="chartOrderAmountTips"/>
                </template>
                <template v-slot:head(saleNum)="data">
                    <TextPopoverTips :label="data.label" value="saleQuantity" text-tips="chartSaleQuantityTips"/>
                </template>
                <template v-slot:head(totalAmount)="data">
                    <TextPopoverTips :label="data.label" value="orderAmount" text-tips="orderAmountTips"/>
                </template>
                <template #cell(totalAmount)="{ item }">
                    ${{item.totalAmount}}
                </template>
                <template v-slot:empty>
                    <div class="empty-table">{{$t('noMoreData')}}</div>
                </template>
            </b-table>
            <Pagination :tableData="tableData" :totalRows="total" @pagination="paginationFun"/>
        </div>
    </div>
</template>

<script>
import { shortcuts, reportOption } from '../../option'
import { orderAllStatus } from '@/mixins/orderStatus'
import { mapState } from 'vuex'
import { export_report_sale_chart, report_sale_chart } from '@/api/modules/report'
import { exportFileFun } from '@/utils/export'
import { formatAMPM, timeCount, noZoneFormatAMPM } from '@/utils/time'
import ColumnAndLine from './components/ColumnAndLine.vue'
import TextPopoverTips from '@/views/report/components/TextPopoverTips.vue'
import ShortcutDatePicker from '@/views/report/components/ShortcutDatePicker.vue'

export default {
    components: {
        ShortcutDatePicker,
        TextPopoverTips,
        ColumnAndLine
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
                    label: this.$t('dayTime')
                },
                {
                    key: 'orderNum',
                    label: this.$t('orderQuantity'),
                },
                {
                    key: 'saleNum',
                    label: this.$t('saleQuantity'),
                },
                {
                    key: 'totalAmount',
                    label: this.$t('orderAmount'),
                }
            ],
            // 就餐方式
            mealType: { label: this.$t('all') },
            datePicker: this.getNowMouth(),
            shortcuts: shortcuts.filter((item) => item.text === 'mouth' || item.text === 'lastMouth' || item.text === 'diy')
                .map((item=>({
                    label: `${this.$t(item.text)}`,
                    value: item.value,
                    time: item.getTime(),
            }))),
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
        }
    },
    methods: {
        formatAMPM,
        noZoneFormatAMPM,
        getNowMouth() {
            const nowMonth = new Date().getMonth() // 当前月
            const nowYear = new Date().getFullYear() // 当前年
            const start = new Date(nowYear, nowMonth, 1)
            const end = new Date(nowYear, nowMonth + 1, 0)
            end.setHours(23, 59, 59, 999)
            return [start, end]
        },
        exportSaleChart() {
            const params = {
                startTime: this.startTime,
                endTime: this.endTime,
                orderType: this.mealtype,
                merchantId: this.merchantDetail.merchantId,
            }
            export_report_sale_chart(params)
                .then(response => {
                    exportFileFun(response, `${this.$t('salesChart')}.xlsx`)
                })
        },
        paginationFun(val) {
            this.pagination = val
            this.getSaleChart()
        },
        getSaleChart() {
            const data = {
                startTime: this.startTime,
                endTime: this.endTime,
                orderType: this.mealtype,
                merchantId: this.merchantDetail.merchantId,
                orderBy: this.orderBy,
            }
            // 不分页获取全部数据渲染图表
            report_sale_chart(data)
                .then((res) => {
                    this.chartData = res.saleChartInfoVOList?.list.map((item) => ({
                        ...item,
                        time: formatAMPM(item.orderDay, 'yyyy-MM-dd'),
                        totalAmount: (item.totalAmount/100).toFixed(2)
                    }))
                    this.getBeforeTime([noZoneFormatAMPM(this.datePicker[0], 'yyyy-MM-dd'), noZoneFormatAMPM(this.datePicker[1], 'yyyy-MM-dd')])
                    this.random = Math.random()
                })
            report_sale_chart({ ...data,pageVO: this.pagination })
                .then((res) => {
                    this.resultData = res
                    this.getTableData()
                    this.total = res.saleChartInfoVOList.total
                })
        },
        searchBtnFun() {
            //当清空时间选择框后，点击搜索赋予选择框初始时间
            if(this.$refs.shortcutDatePicker.dateValue===null){
                this.$refs.shortcutDatePicker.setShortcutValue(this.shortcuts[0])
                this.$refs.shortcutDatePicker.setDataValue(this.getNowMouth())
            }
            this.pagination.pageNum = 1
            this.getSaleChart()
        },
        resetSearchBtn() {
            this.$refs.shortcutDatePicker.setShortcutValue(this.shortcuts[0])
            this.$refs.shortcutDatePicker.setDataValue(this.getNowMouth())
            this.mealType = { label: this.$t('all') }
            this.pagination = {
                pageNum: 1,
                pageSize: 10
            }
            this.getSaleChart()
        },
        getTableData() {
            this.tableData = this.resultData.saleChartInfoVOList?.list.map((item) => ({
                ...item,
                time: formatAMPM(item.orderDay, 'yyyy-MM-dd'),
                totalAmount: (item.totalAmount/100).toFixed(2)
            }))
        },
        // value为日期数组，例 ["2022-12-13","2022-12-20"]
        getBeforeTime(value) {
            let arr = []
            let str_b = value[0].split('-')
            let str_e = value[1].split('-')
            let date_b = new Date()
            date_b.setFullYear(str_b[0], str_b[1] - 1, str_b[2])
            let date_e = new Date()
            date_e.setFullYear(str_e[0], str_e[1] - 1, str_e[2])
            let unixDb = date_b.getTime() - 24 * 60 * 60 * 1000
            let unixDe = date_e.getTime() - 24 * 60 * 60 * 1000
            for (let j = unixDb; j <= unixDe;) {
                j = j + 24 * 60 * 60 * 1000
                arr.push(noZoneFormatAMPM(new Date(parseInt(j)).getTime(), 'yyyy-MM-dd'))
            }
            this.xAxisData = [...arr]
        },
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        startTime() {
            if (this.$refs.shortcutDatePicker.dateValue?.length) {
                return Date.getDateTimeZone(this.$refs.shortcutDatePicker.dateValue[0]?.getTime())
            }
            return null
        },
        endTime() {
            if (this.$refs.shortcutDatePicker.dateValue?.length) {
                return Date.getDateTimeZone(this.$refs.shortcutDatePicker.dateValue[1]?.getTime())
            }
            return null
        },
        mealtype() {
            let obj = this.newMealTypeOPtions.find(item => item.label === this.mealType.label)
            return obj?.value || ''
        },
    },
    created() {
        this.$nextTick(()=>{
            this.getSaleChart()
        })
    }
}
</script>

<style scoped lang="scss">
.table-title {
    font-size: 20px;
    font-style: normal;
    font-weight: 700;
    line-height: normal;
}
</style>
