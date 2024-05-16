<template>
    <div>
        <MaskMenu :options="menuOptions"/>
        <div class="default-card w-full">
            <div class="p-md-40 p-lg-20 w-full">
                <SubTitle :title="$t('cardReport')" back-router="report"></SubTitle>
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
            <div class="default-card p-40 w-full">
                <template v-if="activeIndex===0">
                    <Overview v-if="isMounted" :data="resultData" :start-time="startTime" :end-time="endTime" :chart-data="chartData"/>
                </template>
                <template v-if="activeIndex===1">
                    <Customer ref="customer" :data="customData" :update-table="sortingChanged" :start-time="startTime" :end-time="endTime" :order-type="mealtype"/>
                </template>
            </div>
        </div>
        <Modal v-model="visible" :title="$t('sendCardReport')" size="md">
            <b-form-group :label="$t('email')" label-for="input-default" class="mx-20 my-32">
                <validation-provider
                    #default="{ errors }"
                    :name="$t('email')"
                    rules="inputRequired|email"
                    ref="email"
                >
                    <b-form-input v-model="email" :placeholder="$t('placeholder.inputReportEmail')"/>
                    <small class="text-danger">{{ errors[0] }}</small>
                </validation-provider>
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
import { formatAMPM, timeCount, getDateTimeZone } from '@/utils/time'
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
import ShortcutDatePicker from '@/views/report/components/ShortcutDatePicker.vue'

export default {
    components: {
        ShortcutDatePicker,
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
            isMounted: false
        }
    },
    methods: {
        formatAMPM,
        resetSearchBtn() {
            this.keyword = ''
            this.$refs.shortcutDatePicker.setShortcutValue(this.shortcuts[0])
            this.$refs.shortcutDatePicker.setDataValue(timeCount(0, 1))
            this.mealType = { label: this.$t('all') }
            if(this.activeIndex===1) this.$refs.customer.reset()
            this.orderBy = 'totalAmount desc'
            this.getCardData()
        },
        searchBtnFun() {
            //当清空时间选择框后，点击搜索赋予选择框初始时间
            if(this.$refs.shortcutDatePicker.dateValue===null){
                this.$refs.shortcutDatePicker.setShortcutValue(this.shortcuts[0])
                this.$refs.shortcutDatePicker.setDataValue(timeCount(0, 1))
            }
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
                orderType: this.mealtype ? this.mealtype : '',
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
            this.$refs.email.validate().then(result => {
                if(!result.valid) {
                    return
                }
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
            })
        },
        sortingChanged(desc,by) {
            if(desc) this.orderBy = by+' desc'
            if(!desc) this.orderBy = by+' asc'
            this.getCardData()
        }
    },
    created() {
        this.$nextTick(()=>{
            this.isMounted=true
            this.getCardData()
        })
    },
    watch: {
        visible(newVal) {
            if (!newVal) {
                this.email = ''
            }
        },
        activeIndex() {
            this.getCardData()
        }
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        startTime() {
            if (this.$refs.shortcutDatePicker.dateValue?.length) {
                return getDateTimeZone(this.$refs.shortcutDatePicker.dateValue[0]?.getTime())
            }
            return null
        },
        endTime() {
            if (this.$refs.shortcutDatePicker.dateValue?.length) {
                return getDateTimeZone(this.$refs.shortcutDatePicker.dateValue[1]?.getTime())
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

</style>
