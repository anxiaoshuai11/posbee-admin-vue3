<template>
    <Modal v-model="visible" size="lg" :title="$t('refunded')" modal-class="refund-modal">
        <div class="container">
            <!-- 退款框 start-->
            <b-col cols="12" lg="5" md="6" sm="12">
                <div class="left">
                    <validation-observer ref="refundForm" #default="{ invalid }">
                        <b-form>
                            <!-- 退款金额 S--- -->
                            <validation-provider #default="{ errors }" :name="$t('refundPrice')" vid="refundPrice"
                                rules="required|pricelimit">
                                <b-form-group :label="$t('refundPrice')">
                                    <b-input-group>
                                        <b-form-input id="refundPrice" type="number" v-model="refundAmount" />
                                        <b-input-group-append>
                                            <b-button variant="outline-primary" @click="handleMaxReturn">
                                                {{ $t('upToReturn') }}
                                            </b-button>
                                        </b-input-group-append>
                                    </b-input-group>
                                    <small class="text-danger">{{ errors[0] }}</small>
                                </b-form-group>
                            </validation-provider>
                            <div>
                                <small v-if="formData && formData.subTotal" class="color999">
                                    {{ $t('actuallyPaid') }}: ${{ parseFloat((formData.subTotal / 100).toFixed(10)) }}，{{
                                        $t('upToReturn') }}
                                    <span v-if="refunInfo.balanceAmount" class="colorFF3A3A">${{
                                        parseFloat((refunInfo.balanceAmount /
                                            100).toFixed(10)) }}</span>
                                    <span v-else class="colorFF3A3A">$ {{ parseFloat((formData.subTotal /
                                        100).toFixed(10)) }}</span>
                                </small>
                            </div>
                            <!-- 退款金额 End--- -->
                            <b-form-group :label="$t('refundReason')" class="mt-2">
                                <v-select v-model="refundReason" label="name" :options="refundWayOptions" :clearable="false"
                                    @input="refundOptionChange" />
                            </b-form-group>
                            <validation-provider #default="{ errors }" :name="$t('otherReason')" vid="otherReason"
                                :rules="`${refundOtherReason ? 'required|max:500' : ''}`">
                                <b-form-group :label="$t('otherReason')" class="mt-2" v-show="refundOtherReason">
                                    <b-form-input id="otherReason" :placeholder="$t('placeholder.enterContent')"
                                        v-model="otherRefundReason" />
                                    <small class="text-danger">{{ errors[0] }}</small>
                                </b-form-group>
                            </validation-provider>
                            <b-form-group :label="$t('refundWay')" class="mt-2">
                                <v-select v-model="refundChannel" label="label" :options="modeOption" :clearable="false" />
                            </b-form-group>
                        </b-form>
                    </validation-observer>
                </div>
            </b-col>
            <!-- 退款框 end -->
            <!-- 订单信息 start -->
            <b-col cols="12" md="6" sm="12">
                <div class="right">
                    <div v-if="formData">
                        <LineTitle :title="$t('orderDetail')"></LineTitle>
                        <b-form @submit.prevent>
                            <b-row>
                                <b-col cols="12">
                                    <b-form-group :label="$t('orderNumber')" label-cols-md="3">
                                        <div class="mt-half"> {{ formData.orderSn }}</div>
                                    </b-form-group>
                                </b-col>
                                <b-col cols="12">
                                    <b-form-group :label="$t('number')" label-cols-md="3">
                                        <div class="mt-half"># {{ formData.orderSort }}</div>
                                    </b-form-group>
                                </b-col>
                                <b-col cols="12">
                                    <b-form-group :label="$t('customerInfo')" label-cols-md="3">
                                        <div class="mt-half" v-if="formData.userId"> {{ formData.accountUsername }}(+ {{
                                            formData.accountMobile }})</div>
                                        <div v-else class="mt-half">----</div>
                                    </b-form-group>
                                </b-col>
                                <b-col cols="12">
                                    <b-form-group :label="$t('orderWay')" label-cols-md="3">
                                        <div class="mt-half">{{ $t('onlineOrder') }}</div>
                                    </b-form-group>
                                </b-col>
                                <b-col cols="12">
                                    <b-form-group :label="$t('eatWay')" label-cols-md="3">
                                        <div class="mt-half">{{ selectDictLabel(mealTypeOPtions, formData.orderType) }}
                                        </div>
                                    </b-form-group>
                                </b-col>
                                <b-col cols="12">
                                    <b-form-group :label="$t('orderStatus')" label-cols-md="3">
                                        <div class="mt-half">{{ selectDictLabel(orderStatusOPtions,
                                            formData.orderStatus) }}
                                        </div>
                                    </b-form-group>
                                </b-col>
                                <b-col cols="12" v-if="formData.orderType === 2 || formData.orderType === 3">
                                    <b-form-group :label="$t('foodCode')" label-cols-md="3">
                                        <div class="mt-half">{{ formData.ticketNum }}</div>
                                    </b-form-group>
                                </b-col>
                                <b-col cols="12" v-if="formData.orderType === 2 || formData.orderType === 3">
                                    <b-form-group :label="$t('pickupTime')" label-cols-md="3" label-for="vi-first-name">
                                        <b-input-group class="input-group-merge">
                                            <b-input-group-prepend is-text v-if="formData.oldEstimatesTime">
                                                <div id="popover-time" class="popover-icon ml-8"></div>
                                            </b-input-group-prepend>
                                            <div class="mt-half" v-if="formData.estimatesTime">{{ formData.estimatesTime |
                                                formatAMPM() }}</div>
                                        </b-input-group>
                                    </b-form-group>
                                </b-col>
                                <b-col cols="12" v-if="formData.orderType === 2 || formData.orderType === 3">
                                    <b-form-group :label="$t('cancatInfo')" label-cols-md="3">
                                        <div class="mt-half" v-if="formData.username || formData.mobile"> {{
                                            formData.username }}(+ {{
        formData.mobile }})</div>
                                        <div class="mt-half" v-else>----</div>
                                    </b-form-group>
                                </b-col>
                                <b-col cols="12" v-if="formData.orderType === 4">
                                    <b-form-group label="收获信息" label-cols-md="3">
                                        <div class="mt-half"> {{ formData.address }}</div>
                                    </b-form-group>
                                </b-col>
                                <b-col cols="12" v-if="formData.orderType === 4">
                                    <b-form-group label="预计送达时间" label-cols-md="3">
                                        <div class="mt-half"> ---- </div>
                                    </b-form-group>
                                </b-col>
                                <b-col cols="12">
                                    <b-form-group :label="$t('paymentStatus')" label-cols-md="3">
                                        <div class="mt-half">{{ selectDictLabel(payStatusOptions, formData.payStatus) }}
                                        </div>
                                    </b-form-group>
                                </b-col>
                                <b-col cols="12">
                                    <b-form-group :label="$t('paymentMethods')" label-cols-md="3">
                                        <div class="mt-half">{{ selectDictLabel(payTypeOption, formData.payType) }}
                                        </div>
                                    </b-form-group>
                                </b-col>
                                <b-col cols="12">
                                    <b-form-group :label="$t('timeofOrder')" label-cols-md="3">
                                        <div class="mt-half">{{ formData.createTime | formatAMPM() }}</div>
                                    </b-form-group>
                                </b-col>
                            </b-row>
                        </b-form>

                        <LineTitle :title="$t('mealDetails')"></LineTitle>
                        <b-media class="my-1 p-16" v-for="(meal, index) in formData.orderMealInfoVOList" :key="index"
                            style="border:1px solid #ccc;">
                            <template v-slot:aside>
                                <b-img width="72" :src="meal.image"></b-img>
                            </template>
                            <div class="d-flex justify-content-between">
                                <div>
                                    <h5 class="mt-0">{{ meal.mealName }}</h5>
                                    <span>{{ meal.mealSpecification.name }}</span>
                                    <p v-for="(itemVOList, index) in meal.orderModifierInfoVOList" :key="index"
                                        class="mb-0 color999">
                                        +{{ itemVOList.modifierName }} ({{ itemVOList.quantity }}份) {{ '$' +
                                            parseFloat((itemVOList.totalAmount / 100).toFixed(10)) }}
                                    </p>
                                </div>
                                <div class="aaa">
                                    <div class="mr-3 font-medium-2">{{ 'x ' + meal.quantity }}</div>
                                    <div class="bbb">
                                        <small v-if="meal.taxFee === 0" class="text-muted"> tax exempt </small>
                                        <div class="ml-2 font-medium-1">{{ '$' + parseFloat((meal.totalAmount /
                                            100).toFixed(10)) }}</div>
                                    </div>
                                </div>
                            </div>
                            <div class="color999 mt-1">{{ meal.note }}</div>
                        </b-media>
                        <div class="notes" v-if="formData.note">{{ $t('remark') }}: {{ formData.note }}</div>
                        <div class="line mt-1"></div>
                        <div class="mt-1">
                            <b-table-simple class="group-table" responsive="lg" borderless style="text-align: right;">
                                <b-tr v-for="(item, index) in payInfoForm" :key="index">
                                    <b-td style="width: 28rem;">
                                        {{ item.label }}
                                    </b-td>
                                    <b-td>
                                        {{ formData[item.prop] ? '$' + parseFloat((formData[item.prop] /
                                            100).toFixed(10)) :
                                            '' }}
                                    </b-td>
                                </b-tr>
                            </b-table-simple>
                        </div>
                        <div class="line mt-1 mb-1"></div>
                        <div v-if="formData.orderRefundVO && formData.orderRefundVO.length !== 0">
                            <LineTitle :title="$t('refundDetails')"></LineTitle>
                            <b-form @submit.prevent class="mt-1" v-for="(refundVo, index) in formData.orderRefundVO"
                                :key="index">
                                <b-row>
                                    <b-col cols="12">
                                        <b-form-group :label="$t('refundList')" label-cols-md="2">
                                            <div class="mt-half">{{ formData.orderSn }}</div>
                                        </b-form-group>
                                    </b-col>
                                    <b-col cols="12">
                                        <b-form-group :label="$t('refundTime')" label-cols-md="2">
                                            <div class="mt-half">{{ refundVo.refundTime | formatAMPM() }}</div>
                                        </b-form-group>
                                    </b-col>
                                    <b-col cols="12">
                                        <b-form-group :label="$t('refundPrice')" label-cols-md="2">
                                            <div class="mt-half">$ {{ parseFloat((refundVo.refundAmount /
                                                100).toFixed(10))
                                            }}</div>
                                        </b-form-group>
                                    </b-col>
                                    <b-col cols="12">
                                        <b-form-group :label="$t('refundStatus')" label-cols-md="2">
                                            <div class="mt-half">{{ selectDictLabel(refundOPtions,
                                                refundVo.refundStatus) }}
                                            </div>
                                        </b-form-group>
                                    </b-col>
                                    <b-col cols="12">
                                        <b-form-group :label="$t('refundWay')" label-cols-md="2">
                                            <div class="mt-half">{{ selectDictLabel(payTypeOption, refundVo.refundType)
                                            }}
                                            </div>
                                        </b-form-group>
                                    </b-col>
                                    <b-col cols="12">
                                        <b-form-group :label="$t('refundReason')" label-cols-md="2">
                                            <div class="mt-half">{{ refundVo.refundReason }}</div>
                                        </b-form-group>
                                    </b-col>
                                </b-row>
                                <div class="line mt-1 mb-1"></div>
                            </b-form>
                        </div>

                        <b-popover target="popover-time" triggers="hover" placement="top">
                            <span>{{ $t('originalTime') }}{{ formData.oldEstimatesTime | formatAMPM() }}</span>
                        </b-popover>
                    </div>
                </div>
            </b-col>
            <!-- 订单信息 end -->
        </div>

        <div slot="footer">
            <b-button variant="outline-primary" @click="onClose">{{ $t('closeBtn') }}</b-button>
            <b-button variant="primary" class="ml-1" @click="onSubmit">
                {{ $t('refundPrice') }}
                <span v-if="refundAmount">
                    ${{ refundAmount }}
                </span>
            </b-button>
        </div>

        <!-- 提示语 -->
        <showTipCallBack></showTipCallBack>

    </Modal>
</template>
<script>
import {
    order_list_detail,
    order_refund_post,
    order_refund_info,
    order_retry_batch,
    refund_retry
} from '@/api/modules/order'
import { mapState } from 'vuex'
import vSelect from 'vue-select'
import showTipCallBack from './RefundToolTip.vue'
import { quick_online_post } from '@/api/modules/pay'
import { orderAllStatus } from '@/mixins/orderStatus'
import { formatAMPM } from '@/utils/time'

export default {
    components: {
        vSelect,
        showTipCallBack
    },
    mixins: [orderAllStatus],
    filters: {
        formatAMPM
    },
    data() {
        return {
            visible: false,
            showtip: false,
            modeOption: [
                { label: this.$t('money'), value: 1 },
                { label: this.$t('CardPoint'), value: 2 }
            ],
            formData: {},
            refundAmount: '',
            refundChannel: '',
            refundReason: '',

            //退款原因option
            refundWayOptions: [],
            // 是否显示其他退款原因输入框
            refundOtherReason: false,
            //其他退款原因
            otherRefundReason: '',
            showTipCallBack: {},
            payInfoForm: [
                { label: this.$t('creditForPoint'), prop: "discountAmount" },
                { label: this.$t('subtotal'), prop: "modifierAmount" },
                { label: this.$t('tax'), prop: "taxFee" },
                { label: this.$t('tip'), prop: "tip" },
                { label: this.$t('package'), prop: "boxFee" },
                { label: this.$t('deliveryFee'), prop: "deliveryFee" },
                { label: this.$t('convFee'), prop: "convFee" },
                { label: this.$t('displayNamePopover'), prop: "transactionFee" },
                { label: this.$t('amount'), prop: "subTotal" },
            ],
            list: {},
            refunInfo: {}
        };
    },
    computed: {
        ...mapState('user', ['userInfo']),
        channel() {
            let obj = this.modeOption.find(item => item.label === this.refundChannel.label)
            return obj?.value || ''
        },
    },
    mounted() {
        this.getReason()
        this.$extend('pricelimit', {
            validate: (val) => {
                if (this.refunInfo.balanceAmount) {
                    return val <= parseFloat((this.refunInfo.balanceAmount / 100).toFixed(10)) && val > 0 ? true : false
                } else if (this.formData.subTotal) {
                    return val <= parseFloat((this.formData.subTotal / 100).toFixed(10)) && val > 0 ? true : false
                }
            },
            //最大值不能为0
            message: 'Field invalid'
        })
    },
    methods: {
        //获取订单详情
        getForm(val) {
            let data = {
                merchantId: this.userInfo.merchantId,
                orderId: val.orderId
            }
            order_list_detail(data).then(res => {
                console.log(res, '详情');
                if (res) {
                    // this.formData = JSON.parse(JSON.stringify(res))
                    this.formData = this.transObjValue(res)
                    if (res.payType == 1) {
                        this.refundChannel = { label: this.$t('money'), value: 1 }
                        this.modeOption = [{ label: this.$t('money'), value: 1 }]
                    } else {
                        this.refundChannel = { label: this.$t('CardPoint'), value: 2 }
                        this.modeOption = [
                            { label: this.$t('money'), value: 1 },
                            { label: this.$t('CardPoint'), value: 2 }
                        ]
                    }
                }

            }).catch(err => { })
        },
        transObjValue(obj) {
            Object.keys(obj).forEach((el, i) => {
                if (Object.prototype.toString.call(obj[el]) !== '[object Array]') {
                    if (obj[el] === 0) {
                        obj[el] = 0 + ''
                    } else {
                        obj[el] = obj[el] || ''
                    }
                } else {
                    obj[el].forEach(v => {
                        this.transObjValue(v)
                    })
                }
            })
            return obj
        },
        //获取退款信息
        getRefundInfo(params) {
            order_refund_info(params).then(res => {
                if (res) {
                    this.refunInfo = res
                    this.refundAmount = res.balanceAmount ? parseFloat((res.balanceAmount / 100).toFixed(10)) : parseFloat((this.formData.subTotal / 100).toFixed(10))
                }
            })
        },
        //获取 退款原因
        getReason() {
            let data = {
                merchantId: this.userInfo.merchantId,
                type: 2
            }
            quick_online_post(data).then(res => {
                res.push({ id: 0, name: this.$t('otherReason') })
                this.refundWayOptions = res
            })
        },
        //退款
        onSubmit() {
            const _this = this
            if (!this.refundReason) {
                this.$message.show({
                    title: '请选择退款原因',
                    icon: 'none',
                    variant: 'secondary'
                })
                return
            }
            this.$refs.refundForm.validate().then(success => {
                if (!success) {
                    return
                }
                let data = {
                    merchantId: this.userInfo.merchantId,
                    orderId: this.formData.orderId,
                    refundAmount: parseFloat((this.refundAmount * 100).toFixed(10)),
                    refundChannel: this.channel,
                    reasonId: this.refundReason.id,
                    refundText: this.refundReason.name === this.$t('otherReason') ? this.otherRefundReason : this.reason,
                }
                this.$bus.$emit('confirmModal', {
                    visible: true,
                    content: this.formData.payType == 2 && this.channel == 1 ? this.langReplace(this.$t('cardpointRefundText'), this.refundChannel.label) : this.langReplace(this.$t('refundConfirmText'), this.refundChannel.label),
                    confirmCallback: ({ hideModal, showSubmitLoading }) => {
                        showSubmitLoading(true)
                        order_refund_post(data).then(res => {
                            console.log(res, '退款成功提示---');
                            this.showTipCallBack = res
                            showSubmitLoading(false)
                            this.$message.success()
                            hideModal()
                            this.$parent.$parent.getOrderList()
                            this.$store.commit('order/SET_infoData_POPUP', { visible: true, info: res })
                        }).catch(err => {
                            showSubmitLoading(false)
                            this.$store.commit('order/SET_infoData_POPUP', { visible: false })
                            hideModal()
                        })
                        this.visible = false
                    },
                })
            })

        },
        onClose() {
            this.refunInfo = {}
            this.refundAmount = ''
            this.refundReason = ''
            this.otherRefundReason = ''
            this.refundOtherReason = false
            this.refundChannel = ''
            this.visible = false
        },
        refundOptionChange(val) {
            if (val.name === this.$t('otherReason')) {
                this.refundOtherReason = true
            } else {
                this.refundOtherReason = false
                this.otherRefundReason = ''
            }

        },
        //最多可退
        handleMaxReturn() {
            if (!this.refunInfo.balanceAmount) {
                this.refundAmount = parseFloat((this.formData.subTotal / 100).toFixed(10))
            } else {
                this.refundAmount = parseFloat((this.refunInfo.balanceAmount / 100).toFixed(10))
            }

        },

    }
}


</script>

<style lang="scss">
.aaa {
    display: flex;
    justify-content: center;
    align-items: center;
}

.bbb {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
}

.mt-half {
    margin-top: 0.5rem;
}

.refund-modal {
    .modal-lg {
        max-width: 1200px;
    }
}

.container {
    width: 100%;
    display: flex;
    justify-content: space-around;

    .left {
        margin-right: 20px;

    }

    .right {
        height: 70vh;
        overflow-x: hidden;
        overflow-y: scroll;

        .form-control {
            border: none !important;
        }

        .input-group-text {
            border: none !important;
            padding: 0.438rem 0.5rem 0.438rem 1rem !important;
        }




    }

    ::v-deep .right .col-form-label {
        color: #999999 !important;
    }

    ::v-deep #payForm .col-form-label {
        text-align: right !important;
    }
}</style>
