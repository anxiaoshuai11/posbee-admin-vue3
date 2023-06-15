<template>
    <Modal v-model="visible" :title="$t('orderDetail')" :confirmText="$t('confirmBtn')" @confirm="visible = false"
        @cancel="visible = false">
        <div v-if="formData">
            <LineTitle :title="$t('orderDetail')"></LineTitle>
            <b-form @submit.prevent>
                <b-row>
                    <b-col cols="12">
                        <b-form-group :label="$t('orderNumber')" label-cols-md="2">
                            <div class="mt-half"> {{ formData.orderSn }}</div>
                        </b-form-group>
                    </b-col>
                    <b-col cols="12">
                        <b-form-group :label="$t('number')" label-cols-md="2">
                            <div class="mt-half"># {{ formData.orderSort }}</div>
                        </b-form-group>
                    </b-col>
                    <b-col cols="12">
                        <b-form-group :label="$t('customerInfo')" label-cols-md="2">
                            <div class="mt-half" v-if="formData.orderType != 1"> {{ formData.username }}(+ {{
                                formData.mobile }})</div>
                            <div v-else class="mt-half">----</div>
                        </b-form-group>
                    </b-col>
                    <b-col cols="12">
                        <b-form-group :label="$t('orderWay')" label-cols-md="2">
                            <div class="mt-half">{{ $t('onlineOrder') }}</div>
                        </b-form-group>
                    </b-col>
                    <b-col cols="12">
                        <b-form-group :label="$t('eatWay')" label-cols-md="2">
                            <div class="mt-half">{{ selectDictLabel(mealTypeOPtions, formData.orderType) }}</div>
                        </b-form-group>
                    </b-col>
                    <b-col cols="12">
                        <b-form-group :label="$t('orderStatus')" label-cols-md="2">
                            <div class="mt-half">{{ selectDictLabel(orderStatusOPtions, formData.orderStatus) }}</div>
                        </b-form-group>
                    </b-col>
                    <b-col cols="12">
                        <b-form-group :label="$t('foodCode')" label-cols-md="2">
                            <div class="mt-half" v-if="formData.ticketNum">{{ formData.ticketNum }}</div>
                            <div v-else class="mt-half">----</div>
                        </b-form-group>
                    </b-col>
                    <b-col cols="12">
                        <b-form-group :label="$t('pickupTime')" label-cols-md="2" label-for="vi-first-name">
                            <b-input-group class="input-group-merge">
                                <b-input-group-prepend is-text>
                                    <div id="popover-time" class="popover-icon ml-8"></div>
                                </b-input-group-prepend>
                                <div class="mt-half">{{ formData.estimatesTime }}</div>
                            </b-input-group>
                        </b-form-group>
                    </b-col>
                    <b-col cols="12">
                        <b-form-group :label="$t('cancatInfo')" label-cols-md="2">
                            <div class="mt-half"> {{ formData.accountUsername }}(+ {{ formData.accountMobile }})</div>
                        </b-form-group>
                    </b-col>
                    <b-col cols="12">
                        <b-form-group :label="$t('paymentStatus')" label-cols-md="2">
                            <div class="mt-half">{{ selectDictLabel(payStatusOptions, formData.payStatus) }}</div>
                        </b-form-group>
                    </b-col>
                    <b-col cols="12">
                        <b-form-group :label="$t('paymentMethods')" label-cols-md="2">
                            <div class="mt-half">{{ selectDictLabel(payTypeOption, formData.payType) }}</div>
                        </b-form-group>
                    </b-col>
                    <b-col cols="12">
                        <b-form-group :label="$t('timeofOrder')" label-cols-md="2">
                            <div class="mt-half">{{ formData.createTime }}</div>
                        </b-form-group>
                    </b-col>
                </b-row>
            </b-form>

            <LineTitle :title="$t('mealDetails')"></LineTitle>
            <b-media class="my-1 p-16" v-for="(meal, index) in formData.orderMealInfoVOList" :key="index"
                style="border:1px solid #ccc;">
                <template v-slot:aside>
                    <b-img blank blank-color="#cba" width="72" alt="placeholder"></b-img>
                </template>
                <div class="d-flex justify-content-between">
                    <div>
                        <h5 class="mt-0 mb-1">{{ meal.mealName }}</h5>
                        <p v-for="(itemVOList, index) in meal.orderModifierInfoVOList" :key="index" class="mb-0 color999">
                            {{ itemVOList.modifierName }}</p>
                    </div>
                    <div class="d-flex font-weight-bolder">
                        <div>{{ 'x' + meal.quantity }}</div>
                        <div class="ml-2">{{ '$' + meal.unitPrice }}</div>
                    </div>
                </div>
                <div class="color999 mt-1">{{ meal.note }}</div>
            </b-media>
            <div class="notes" v-if="formData.note">{{ $t('remark') }}: {{ formData.note }}</div>
            <div class="line mt-1"></div>
            <div class="mt-1">
                <b-form @submit.prevent id="payForm">
                    <b-row>
                        <b-col cols="12" v-for="(item, index) in payInfoForm" :key="index">
                            <b-form-group v-if="formData[item.prop] !== null" :label="item.label" label-cols-md="10">
                                <b-input-group v-if="formData[item.prop]" prepend="$" class="input-group-merge">
                                    <div class="mt-half"> {{ formData[item.prop] }}</div>
                                </b-input-group>
                            </b-form-group>
                        </b-col>
                    </b-row>
                </b-form>
            </div>
            <div class="line mt-1 mb-1"></div>
            <div v-if="formData.orderRefundVO && formData.orderRefundVO.length !== 0">
                <LineTitle :title="$t('refundDetails')"></LineTitle>
                <b-form @submit.prevent class="mt-1" v-for="(refundVo, index) in formData.orderRefundVO" :key="index">
                    <b-row>
                        <b-col cols="12">
                            <b-form-group :label="$t('refundList')" label-cols-md="2">
                                <div class="mt-half">{{ formData.orderSn }}</div>
                            </b-form-group>
                        </b-col>
                        <b-col cols="12">
                            <b-form-group :label="$t('refundTime')" label-cols-md="2">
                                <div class="mt-half">{{ refundVo.refundTime }}</div>
                            </b-form-group>
                        </b-col>
                        <b-col cols="12">
                            <b-form-group :label="$t('refundPrice')" label-cols-md="2">
                                <div class="mt-half">{{ refundVo.refundAmount }}</div>
                            </b-form-group>
                        </b-col>
                        <b-col cols="12">
                            <b-form-group :label="$t('refundStatus')" label-cols-md="2">
                                <div class="mt-half">{{ refundVo.refundStatus }}</div>
                            </b-form-group>
                        </b-col>
                        <b-col cols="12">
                            <b-form-group :label="$t('refundWay')" label-cols-md="2">
                                <div class="mt-half">{{ selectDictLabel(refundOPtions, refundVo.refundType) }}</div>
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
                <span>{{ $t('originalTime') }}{{ formData.estimatesTime }}</span>
            </b-popover>
        </div>
    </Modal>
</template>
<script>
import {
    order_list_detail
} from '@/api/modules/order'
import { orderAllStatus } from '@/mixins/orderStatus'
import { mapState } from 'vuex'
export default {
    mixins: [orderAllStatus],
    data() {
        return {
            visible: false,
            formData: {},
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
            // status: [
            //     // 订单状态
            //     { 1: this.$t('pendingOrder'), 2: this.$t('receiveOrder'), 3: this.$t('bebooked'), 4: this.$t('inProduct'), 5: this.$t('waitMeal'), 6: this.$t('delivered'), 7: this.$t('closed'), 8: this.$t('completed'), 9: this.$t('cancelled') },
            //     //支付状态
            //     { 1: this.$t('unpaid'), 2: this.$t('paid'), 3: this.$t('refunding'), 4: this.$t('rebates'), 5: this.$t('fullRefund') },
            //     //支付方式
            //     { 1: this.$t('money'), 2: this.$t('CardPoint') },
            //     //退款状态  为null就是没有退款
            //     { '1': this.$t('rebates'), '2': this.$t('fullRefund'), '3': this.$t('refundFailed') },
            //     // 就餐方式
            //     { 1: this.$t('dine'), 2: this.$t('pickup'), 3: this.$t('carPickUp'), 4: this.$t('delivery') },
            // ],
        };
    },
    computed: {
        ...mapState('user', ['userInfo']),
    },
    methods: {
        getForm(val) {

            let data = {
                merchantId: this.userInfo.merchantId,
                orderId: val.orderId
            }
            order_list_detail(data).then(res => {
                if (res) {
                    this.formData = res
                }

            }).catch(err => { })
        }
    }
}


</script>
<style lang="scss" scoped>
.form-control {
    border: none !important;
}

.input-group-text {
    border: none !important;
    padding: 0.438rem 0.5rem 0.438rem 1rem !important;
}

::v-deep .col-form-label {
    color: #999999 !important;
}

#payForm ::v-deep .col-form-label {
    text-align: right !important;
}
</style>