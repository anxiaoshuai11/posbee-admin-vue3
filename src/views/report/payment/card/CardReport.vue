<template>
    <div>
        <MaskMenu :options="menuOptions"/>
        <div class="default-card w-full">
            <div class="p-md-40 p-lg-20 w-full">
                <SubTitle :title="$t('cardReport')"></SubTitle>
            </div>
            <Tab :tabArr.sync="tabArr" :activeIndex.sync="activeIndex">
                <template slot="right" v-if="activeIndex === 0">
                    <el-button style="margin-top: -8px" @click="visible=true">
                        {{ $t('email') }}
                    </el-button>
                    <el-button style="margin-top: -8px" type="success" @click="exportCard">
                        {{ $t('export') }}
                    </el-button>
                    <el-button style="margin-top: -8px" type="primary" v-print="print">
                        {{ $t('printBtn') }}
                    </el-button>
                </template>
                <template slot="right" v-if="activeIndex === 1">
                    <el-button style="margin-top: -8px" type="success" @click="exportCustomerCard">
                        {{ $t('export') }}
                    </el-button>
                </template>
            </Tab>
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
            <div class="default-card p-md-40 p-lg-20 w-full">
                <template v-if="activeIndex===0">
                    <Overview :data="resultData" :start-time="startTime" :end-time="endTime" :chart-data="chartData"/>
                </template>
                <template v-if="activeIndex===1">
                    <Customer ref="customer" :data="customData" :update-table="sortingChanged"/>
                </template>
            </div>
        </div>
        <Modal v-model="visible" :title="$t('sendCardReport')" size="md">
            <b-form-group :label="$t('email')" label-for="input-default" class="mx-20 my-32">
                <b-form-input v-model="email" :placeholder="$t('placeholder.inputReportEmail')"/>
            </b-form-group>
            <div class="footer" slot="footer">
                <div>
                    <b-button class="ws-noWrp cancel-btn mr-20" variant="outline-primary" @click="visible=false">
                        {{ $t('cancel') }}
                    </b-button>
                    <b-button type="primary" class="bg-695AFF" @click="sendEmail">
                        {{ $t('send') }}
                    </b-button>
                </div>
            </div>
        </Modal>
    </div>
</template>

<script>
import { shortcuts, reportOption } from '../../option'
import { formatAMPM, timeCount } from '@/utils/time'
import { orderAllStatus } from '@/mixins/orderStatus'
import { mapState } from 'vuex'
import { exportFileFun } from '@/utils/export'
import TextPopoverTips from '@/views/report/components/TextPopoverTips.vue'
import {
    export_report_card_type, export_report_customer_card,
    report_card, report_customer_card, send_report_card_email
} from '@/api/modules/report'
import CardPie from '@/views/report/payment/card/components/CardPie.vue'
import Overview from '@/views/report/payment/card/components/Overview.vue'
import Customer from '@/views/report/payment/card/components/Customer.vue'

export default {
    components: {
        Customer,
        Overview,
        TextPopoverTips,
        CardPie
    },
    mixins: [orderAllStatus],
    data() {
        return {
            showMask: false,
            menuOptions: [...reportOption],
            // 就餐方式
            mealType: { label: this.$t('all') },
            datePicker: timeCount(0, 1),
            shortcuts: shortcuts.map((item=>({
                label: `${this.$t(item.text)}`,
                value: item.value,
                time: item.getTime(),
            }))),
            shortcutValue: this.$t('today'),
            totalText: this.$t('total'),
            storePayText: this.$t('storePay'),
            cardPointText: this.$t('CardPoint'),
            chartData: [],
            resultData: {},
            xAxisData: [],
            tabArr: [
                { text: this.$t('overview') },
                { text: this.$t('customer') },
            ],
            activeIndex: 0,
            customData: [],
            visible: false,
            email: '',
            print: {
                id: 'printMe',
                preview: false,
                previewTitle: 'print Title', // The title of the preview window. The default is 打印预览
                popTitle: 'good print',
                extraCss: '',
                extraHead: '<meta name="viewport" content="width=device-width, initial-scale=1.0,maximum-scale=1.0, user-scalable=no" >',
                previewBeforeOpenCallback(vue) {
                    console.log('正在加载预览窗口')
                },
                previewOpenCallback(vue) {
                    console.log('已经加载完预览窗口')
                },
                beforeOpenCallback(vue) {
                    vue.printLoading = true
                    console.log('打开之前')
                },
                openCallback(vue) {
                    vue.printLoading = false
                    console.log('执行了打印')
                },
                closeCallback(vue) {
                    console.log('关闭了打印工具')
                }
            },
            orderBy: 'totalAmount desc',
            dateWatch: true,
            shortcutWatch: true
        }
    },
    methods: {
        formatAMPM,
        resetSearchBtn() {
            this.keyword = ''
            this.shortcutValue = this.shortcuts[0]
            this.datePicker = timeCount(0, 1)
            this.mealType = { label: this.$t('all') }
            this.$refs.customer.reset()
            this.orderBy = 'totalAmount desc'
            this.getCardData()
        },
        searchBtnFun() {
            this.getCardData()
        },
        exportCard() {
            const params = {
                startTime: this.startTime,
                endTime: this.endTime,
                orderType: this.mealtype,
                merchantId: this.merchantDetail.merchantId
            }
            export_report_card_type(params)
                .then(response => {
                    exportFileFun(response, `${this.$t('cardReport')}.xlsx`)
                })
        },
        exportCustomerCard() {
            const params = {
                startTime: this.startTime,
                endTime: this.endTime,
                orderType: this.mealtype,
                merchantId: this.merchantDetail.merchantId
            }
            export_report_customer_card(params)
                .then(response => {
                    exportFileFun(response, `${this.$t('customerCardReport')}.xlsx`)
                })
        },
        getCardData() {
            let data = {
                startTime: this.startTime,
                endTime: this.endTime,
                orderType: this.orderType ? this.orderType : '',
                merchantId: this.merchantDetail.merchantId
            }
            if (this.activeIndex === 0) {
                report_card(data)
                    .then((res) => {
                        this.resultData = {
                            ...res,
                            refundAmount:(res.refundAmount/100).toFixed(2),
                            totalAmount:(res.totalAmount/100).toFixed(2)
                        }
                        this.chartData = res.cardTypeDetailVOList.map((item)=>({
                            ...item,
                            processAmount:(item.processAmount/100).toFixed(2),
                            refundAmount:(item.refundAmount/100).toFixed(2),
                            totalAmount:(item.totalAmount/100).toFixed(2)
                        }))
                    })
            }
            if (this.activeIndex === 1) {
                data={
                    ...data,
                    orderBy:this.orderBy
                }
                report_customer_card(data)
                    .then((res) => {
                        this.customData = res
                    })
            }
        },
        sendEmail() {
            const data = {
                startTime: this.startTime,
                endTime: this.endTime,
                orderType: this.mealtype,
                merchantId: this.merchantDetail.merchantId,
                email: this.email
            }
            send_report_card_email(data)
                .then(res => {
                    this.$message.success()
                    this.visible = false
                })
        },
        sortingChanged(desc,by) {
            if(desc) this.orderBy = by+' desc'
            if(!desc) this.orderBy = by+' asc'
            this.getCardData()
        }
    },
    created() {
        this.getCardData()
    },
    watch: {
        visible(newVal) {
            if (!newVal) {
                this.email = ''
            }
        },
        activeIndex() {
            this.getCardData()
        },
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

</style>
