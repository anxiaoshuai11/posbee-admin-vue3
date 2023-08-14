<template>
    <div>
        <MaskMenu :options="menuOptions"/>
        <div class="w-full">
            <div class="default-card p-md-40 p-lg-20 w-full flex-row align-content-center justify-content-between">
                <SubTitle :title="$t('salesChart')"></SubTitle>
                <el-button type="success" @click="exportSaleChart">{{ $t('export') }}</el-button>
            </div>
        </div>
        <div class="line"></div>
        <div class="default-card">
            <b-form class="px-40 pt-20">
                <b-row>
                    <b-col cols="16">
                        <!--时间-->
                        <b-form-group :label="$t('dayTime')" label-for="input-default" class="xs-dis-none">
                            <div class="flex-row align-items-center">
                                <!--开始日期 / 结束日期-->
                                <el-date-picker
                                    v-model="datePicker"
                                    type="datetimerange"
                                    style="width: 460px"
                                    align="right"
                                    ref="datePicker"
                                    :start-placeholder="$t('startDate')"
                                    :end-placeholder="$t('endDate')"
                                    format="yyyy-MM-dd hh:mm:ss A"
                                    :default-time="['00:00:00', '23:59:59']"
                                />
                                <v-select style="width: 110px" v-model="shortcutValue" label="label" :options="shortcuts" :clearable="false" />
                            </div>
                        </b-form-group>
                    </b-col>
                    <b-col>
                        <!--就餐方式-->
                        <b-form-group :label="$t('eatWay')" label-for="input-default">
                            <v-select v-model="mealType" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                                      label="label"
                                      :options="mealTypeOPtions" :clearable="false"
                            />
                        </b-form-group>
                    </b-col>
                    <b-col>
                        <div class="ml-lg-4 ml-md-1 ml-sm-0 mt-20">
                            <!--查询-->
                            <b-button v-ripple.400="'rgba(255, 255, 255, 0.15)'" variant="primary" class="w-94"
                                      @click="searchBtnFun"
                            >
                                {{ $t('query') }}
                            </b-button>
                            <!--重置-->
                            <b-button class="resetBtn w-94 cancel-btn ml-16" @click="resetSearchBtn"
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
        <div class="default-card min-h-420 mt-16 p-md-40 p-lg-20">
            <div>
                <span class="table-title"
                >{{ formatAMPM(datePicker[0], 'yyyy/MM/dd') }}-{{ formatAMPM(datePicker[1], 'yyyy/MM/dd') }}</span>
                <span class="table-title px-12">{{ this.$t('orderingSituation') }}</span>
                <span>({{ this.$t('orderTimeStatistics') }})</span>
            </div>
            <ColumnAndLine :key="this.random" :data="this.tableData"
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
                    <TextPopoverTips :label="data.label" value="mealOrderQuantity" text-tips="chartOrderQuantityTips"/>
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
import { formatAMPM, timeCount } from '@/utils/time'
import ColumnAndLine from './components/ColumnAndLine.vue'
import TextPopoverTips from '@/views/report/components/TextPopoverTips.vue'

export default {
    components: {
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
            shortcutValue: this.$t('mouth'),
            orderBy: '',
            pagination: {
                pageNum: 1,
                pageSize: 10
            },
            total: 0,
            tableData: [],
            xAxisData: [],
            random: 0,
            dateWatch: true,
            shortcutWatch: true
        }
    },
    methods: {
        formatAMPM,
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
                pageVO: this.pagination
            }
            report_sale_chart(data)
                .then((res) => {
                    this.resultData = res
                    this.getTableData()
                    this.getBeforeTime([formatAMPM(this.datePicker[0], 'yyyy-MM-dd'), formatAMPM(this.datePicker[1], 'yyyy-MM-dd')])
                    this.total = res.saleChartInfoVOList.total
                    this.random = Math.random()
                })
        },
        searchBtnFun() {
            this.pagination.pageNum = 1
            this.getSaleChart()
        },
        resetSearchBtn() {
            this.shortcutValue = {
                label: this.$t('mouth'),
                value: 'mouth',
                time: this.getNowMouth(),
            }
            this.datePicker = this.getNowMouth()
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
            date_b.setUTCFullYear(str_b[0], str_b[1] - 1, str_b[2])
            let date_e = new Date()
            date_e.setUTCFullYear(str_e[0], str_e[1] - 1, str_e[2])
            let unixDb = date_b.getTime() - 24 * 60 * 60 * 1000
            let unixDe = date_e.getTime() - 24 * 60 * 60 * 1000
            for (let j = unixDb; j <= unixDe;) {
                j = j + 24 * 60 * 60 * 1000
                arr.push(formatAMPM(new Date(parseInt(j)), 'yyyy-MM-dd'))
            }
            this.xAxisData = [...arr]
        },
    },
    watch: {
        shortcutValue(newVal){
            if(this.dateWatch){
                this.shortcutWatch=false
                this.datePicker=newVal.time
                if(newVal.value==='diy'){
                    //确保值更新后在聚焦
                    setTimeout(()=>{
                        this.$refs.datePicker.focus()
                    },500)
                }
                // 联动时防止进行二次更新
                setTimeout(()=>{
                    this.shortcutWatch=true
                },500)
            }
        },
        datePicker(newVal){
            if (this.shortcutWatch){
                this.dateWatch=false
                let isDiy=true
                this.shortcuts.forEach((item)=>{
                    if(item.time.length>0 && item.time[0].getTime()-newVal[0].getTime()===0 && item.time[1].getTime()-newVal[1].getTime()===999){
                        this.shortcutValue={ label: item.label }
                        isDiy=false
                    }
                })
                if(isDiy) this.shortcutValue={ label: this.$t('diy') }
                this.datePicker=newVal
                // 联动时防止进行二次更新
                setTimeout(()=>{
                    this.dateWatch=true
                },500)
            }
        }
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        startTime() {
            if (this.datePicker?.length) {
                return this.datePicker[0]?.getTime()
            }
            return null
        },
        endTime() {
            if (this.datePicker?.length) {
                return this.datePicker[1]?.getTime()
            }
            return null
        },
        mealtype() {
            let obj = this.mealTypeOPtions.find(item => item.label === this.mealType.label)
            return obj?.value || ''
        },
    },
    created() {
        this.getSaleChart()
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
