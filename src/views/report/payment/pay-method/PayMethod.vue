<template>
    <div>
        <MaskMenu :options="menuOptions"/>
        <div class="w-full">
            <div class="default-card p-md-40 p-lg-20 w-full flex-row align-content-center justify-content-between">
                <SubTitle :title="$t('paymentMethods')" back-router="report"></SubTitle>
                <el-button type="success" @click="exportPayMethod">{{ $t('export') }}</el-button>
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
                                >
                                    {{ $t('reset') }}
                                </b-button>
                            </div>
                        </b-col>
                    </b-row>
                </b-form>
            </div>
            <div class="default-card p-40 w-full mt-16">
                <div class="flex-row align-items-end">
                    <div class="timeTitle">{{ this.$t('paySituation') }}
                        ({{datePicker[0] ? noZoneFormatAMPM(datePicker[0], 'yyyy-MM-dd hh:mm AM/PM') : $t('startDate') }}-{{ datePicker[1] ? noZoneFormatAMPM(datePicker[1], 'yyyy-MM-dd hh:mm AM/PM') : $t('endDate') }})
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
import { formatAMPM, timeCount, getDateTimeZone, noZoneFormatAMPM } from '@/utils/time'
import { orderAllStatus } from '@/mixins/orderStatus'
import { mapState } from 'vuex'
import { exportFileFun } from '@/utils/export'
import TextPopoverTips from '@/views/report/components/TextPopoverTips.vue'
import {
    export_report_pay_type, report_pay
} from '@/api/modules/report'
import PayPie from '@/views/report/payment/pay-method/components/PayPie.vue'
import PayLine from '@/views/report/payment/pay-method/components/PayLine.vue'
import ShortcutDatePicker from '@/views/report/components/ShortcutDatePicker.vue'

export default {
    components: {
        ShortcutDatePicker,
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
        resetSearchBtn() {
            this.keyword = ''
            this.$refs.shortcutDatePicker.setShortcutValue(this.shortcuts[5])
            this.$refs.shortcutDatePicker.setDataValue(this.getNowMouth())
            this.mealType = { label: this.$t('all') }
            this.getPaymentData()
        },
        searchBtnFun() {
            //当清空时间选择框后，点击搜索赋予选择框初始时间
            if(this.$refs.shortcutDatePicker.dateValue===null){
                this.$refs.shortcutDatePicker.setShortcutValue(this.shortcuts[5])
                this.$refs.shortcutDatePicker.setDataValue(this.getNowMouth())
            }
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
                    exportFileFun(response, `${this.$t('paymentMethods')}.xlsx`)
                })
        },
        getPaymentData() {
            const data = {
                startTime: this.startTime,
                endTime: this.endTime,
                orderType: this.mealtype ? this.mealtype : '',
                merchantId: this.merchantDetail.merchantId
            }
            report_pay(data)
                .then((res) => {
                    this.getBeforeTime([noZoneFormatAMPM(this.datePicker[0], 'yyyy-MM-dd'), noZoneFormatAMPM(this.datePicker[1], 'yyyy-MM-dd')])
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
                arr.push(noZoneFormatAMPM(new Date(parseInt(j)).getTime(), 'yyyy-MM-dd'))
            }
            this.xAxisData = [...arr]
        }
    },
    created() {
        this.$nextTick(()=>{
            this.$refs.shortcutDatePicker.setShortcutValue(this.shortcuts[5])
            this.getPaymentData()
        })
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
