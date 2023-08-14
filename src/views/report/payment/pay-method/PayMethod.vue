<template>
    <div>
        <MaskMenu :options="menuOptions"/>
        <div class="w-full">
            <div class="default-card p-md-40 p-lg-20 w-full flex-row align-content-center justify-content-between">
                <SubTitle :title="$t('paymentMethod')"></SubTitle>
                <el-button type="success" @click="exportPayMethod">{{ $t('export') }}</el-button>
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
                                >
                                    {{ $t('reset') }}
                                </b-button>
                            </div>
                        </b-col>
                    </b-row>
                </b-form>
            </div>
            <div class="default-card p-md-40 p-lg-20 w-full mt-16">
                <div class="flex-row align-items-end">
                    <div class="timeTitle">{{ this.$t('paySituation') }}
                        ({{
                            formatAMPM(datePicker[0], 'yyyy-MM-dd hh:mm AM/PM')
                        }}-{{ formatAMPM(datePicker[1], 'yyyy-MM-dd hh:mm AM/PM') }})
                    </div>
                    <span class="table-tip ml-8">({{ this.$t('payTimeStatistics') }})</span>
                </div>
                <b-row>
                    <b-col>
                        <PayPie :key="random" :data="chartData"/>
                    </b-col>
                    <b-col class="flex-row align-items-center">
                        <b-table bordered borderless fixed striped hover :items="this.chartData" :fields="tableColumns"
                                 :tbody-tr-class="rowClass"
                        >
                            <template #cell(payChannelName)="{ item }">
                                {{ item.payType === 1 ? storePayText : item.payType === 2 ? cardPointText : totalText }}
                            </template>
                            <template #cell(totalAmount)="{ item }">
                                ${{ item.totalAmount }}
                            </template>
                        </b-table>
                    </b-col>
                </b-row>
                <div class="timeTitle">{{ this.$t('dailyDisplay') }}</div>
                <PayLine :key="random" :data="resultData.payTypeInfoReportVOList" :x-axis-data="xAxisData"/>
                <div class="flex-row pb-16">
                    <div>
                        <span>{{ this.$t('total') }}</span>
                        <span class="color695AFF pl-8">${{ Number(this.resultData.totalAmount/100).toFixed(2) }}</span>
                    </div>
                    <div class="px-20">
                        <span>{{ this.$t('sumCardPoint') }}</span>
                        <span class="color695AFF pl-8">${{ Number(this.resultData.totalCardPointAmount/100).toFixed(2) }}</span>
                    </div>
                    <div>
                        <span>{{ this.$t('sumStorePay') }}</span>
                        <span class="color695AFF pl-8">${{ Number(this.resultData.totalPayInStoreAmount/100).toFixed(2) }}</span>
                    </div>
                </div>
                <b-table bordered borderless fixed striped hover :items="resultData.payTypeInfoReportVOList"
                         :fields="dayTableColumns" show-empty
                >
                    <template v-slot:cell(index)="data">
                        {{ data.index + 1 }}
                    </template>
                    <template #cell(createTime)="{ item }">
                        {{ formatAMPM(item.createTime, 'yyyy-MM-dd') }}
                    </template>
                    <template #cell(cardPointeAmount)="{ item }">
                        ${{ item.cardPointeAmount }}
                    </template>
                    <template #cell(payStoreAmount)="{ item }">
                        ${{ item.payStoreAmount }}
                    </template>
                    <template v-slot:empty>
                        <div class="empty-table">{{$t('noMoreData')}}</div>
                    </template>
                </b-table>
            </div>
        </div>
    </div>
</template>

<script>
import { shortcuts, reportOption } from '../../option'
import { formatAMPM } from '@/utils/time'
import { orderAllStatus } from '@/mixins/orderStatus'
import { mapState } from 'vuex'
import { exportFileFun } from '@/utils/export'
import TextPopoverTips from '@/views/report/components/TextPopoverTips.vue'
import {
    export_report_pay_type, report_pay
} from '@/api/modules/report'
import PayPie from '@/views/report/payment/pay-method/components/PayPie.vue'
import PayLine from '@/views/report/payment/pay-method/components/PayLine.vue'

export default {
    components: {
        TextPopoverTips,
        PayPie,
        PayLine
    },
    mixins: [orderAllStatus],
    data() {
        return {
            showMask: false,
            menuOptions: [...reportOption],
            // 就餐方式
            mealType: { label: this.$t('all') },
            datePicker: this.getNowMouth(),
            shortcuts: shortcuts.map((item=>({
                label: `${this.$t(item.text)}`,
                value: item.value,
                time: item.getTime(),
            }))),
            shortcutValue: this.$t('mouth'),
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
                    label: this.$t('payAmount'),
                }
            ],
            dayTableColumns: [
                {
                    key: 'index',
                    label: '#',
                    thStyle: {
                        width: '40px'
                    }
                },
                {
                    key: 'createTime',
                    label: this.$t('dayTime'),
                    sortable: true
                },
                {
                    key: 'cardPointeAmount',
                    label: this.$t('CardPoint'),
                    sortable: true
                },
                {
                    key: 'payStoreAmount',
                    label: this.$t('storePay'),
                    sortable: true
                }
            ],
            random: 0,
            xAxisData: [],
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
        resetSearchBtn() {
            this.keyword = ''
            this.shortcutValue = {
                label: this.$t('mouth'),
                value: 'mouth',
                time: this.getNowMouth(),
            }
            this.datePicker = this.getNowMouth()
            this.mealType = { label: this.$t('all') }
            this.getPaymentData()
        },
        searchBtnFun() {
            this.getPaymentData()
        },
        exportPayMethod() {
            const params = {
                startTime: this.startTime,
                endTime: this.endTime,
                orderType: this.mealtype,
                merchantId: this.merchantDetail.merchantId
            }
            export_report_pay_type(params)
                .then(response => {
                    exportFileFun(response, `${this.$t('paymentMethod')}.xlsx`)
                })
        },
        getPaymentData() {
            const data = {
                startTime: this.startTime,
                endTime: this.endTime,
                orderType: this.orderType ? this.orderType : '',
                merchantId: this.merchantDetail.merchantId
            }
            report_pay(data)
                .then((res) => {
                    this.getBeforeTime([formatAMPM(this.datePicker[0], 'yyyy-MM-dd'), formatAMPM(this.datePicker[1], 'yyyy-MM-dd')])
                    this.resultData = res.payTypeByDayReport
                    this.resultData.payTypeInfoReportVOList=this.resultData.payTypeInfoReportVOList.map((item)=>({
                        ...item,
                        cardPointeAmount:(item.cardPointeAmount/100).toFixed(2),
                        payStoreAmount:(item.payStoreAmount/100).toFixed(2)
                    }))
                    this.chartData = res.reportPayTypeChartVOList.map((item)=>({
                        ...item,
                        totalAmount:(item.totalAmount/100).toFixed(2)
                    }))
                    this.random = Math.random()
                })
        },
        rowClass(item, type) {
            if (!item || type !== 'row') return
            if (item.payType === 0) return 'bg-695AFF colorFFFFFF'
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
        }
    },
    created() {
        this.getPaymentData()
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
}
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
</style>
