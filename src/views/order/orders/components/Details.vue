<template>
    <div :class="[isDetailModal ? 'detailModal' : '']">
        <LineTitle :title="$t('orderDetail')"></LineTitle>
        <b-form @submit.prevent>
            <b-row>
                <b-col cols="12">
                    <b-form-group :label="$t('orderNumber')" :label-cols-md="colsMd">
                        <div class="mt-half"> {{ formData.orderSn }}</div>
                    </b-form-group>
                </b-col>
                <b-col cols="12">
                    <b-form-group :label="$t('number')" :label-cols-md="colsMd">
                        <div class="mt-half"># {{ formData.orderSort }}</div>
                    </b-form-group>
                </b-col>
                <b-col cols="12">
                    <b-form-group :label="$t('customerInfo')" :label-cols-md="colsMd">
                        <div class="mt-half" v-if="formData.userId"> {{ formData.accountUsername }}(+1  {{
                            formData.accountMobile }})</div>
                        <div v-else class="mt-half">----</div>
                    </b-form-group>
                </b-col>
                <b-col cols="12">
                    <b-form-group :label="$t('orderWay')" :label-cols-md="colsMd">
                        <div class="mt-half">{{ selectDictLabel(orderChanelOptions, formData.orderChannel) }}</div>
                    </b-form-group>
                </b-col>
                <b-col cols="12">
                    <b-form-group :label="$t('eatWay')" :label-cols-md="colsMd">
                        <div class="mt-half">{{ selectDictLabel(mealTypeOPtions, formData.orderType) }}</div>
                    </b-form-group>
                </b-col>
                <b-col cols="12">
                    <b-form-group :label="$t('orderStatus')" :label-cols-md="colsMd">
                        <div class="mt-half">{{ selectDictLabel(orderStatusOPtions, formData.orderStatus) }}</div>
                    </b-form-group>
                </b-col>
                <b-col cols="12">
                    <b-form-group :label="$t('foodCode')" :label-cols-md="colsMd">
                        <div class="mt-half" v-if="formData.orderType !== 1">{{ formData.ticketNum }}</div>
                        <div v-else class="mt-half">----</div>
                    </b-form-group>
                </b-col>
                <b-col cols="12" v-if="formData.orderType === 3 || formData.orderType === 4">
                    <b-form-group :label="$t('pickupTime')" :label-cols-md="colsMd">
                            <b-input-group class="input-group-merge" id="exampleInputEmail1">
                            <b-input-group-prepend is-text v-if="formData.oldEstimatesTime">
                                <div id="popover-time" class="popover-icon ml-8"></div>
                            </b-input-group-prepend>
                            <div class="mt-half" v-if="formData.estimatesTime">
                                {{ formData.estimatesTime | formatAMPM() }}</div>
                        </b-input-group>
                    </b-form-group>
                </b-col>
                <b-col cols="12" v-if="formData.orderType === 3 || formData.orderType === 4">
                    <b-form-group :label="$t('cancatInfo')" :label-cols-md="colsMd">
                        <div class="mt-half" v-if="formData.username || formData.mobile">
                            {{ formData.username }}(+ {{ formData.mobile }})</div>
                        <div class="mt-half" v-else>----</div>
                    </b-form-group>
                </b-col>
                <b-col cols="12" v-if="formData.orderType === 2">
                    <b-form-group :label="$t('harvestInfo')" :label-cols-md="colsMd">
                        <div class="mt-half"> {{ formData.address }}</div>
                        <div class="mt-half" v-if="formData.username || formData.mobile"> {{ formData.username }}(+ {{
                            formData.mobile }})</div>
                    </b-form-group>
                </b-col>
                <b-col cols="12" v-if="formData.orderType === 2">
                    <b-form-group :label="$t('estimatedDeliveryTime')" :label-cols-md="colsMd">
                        <b-input-group class="input-group-merge">
                            <b-input-group-prepend is-text v-if="formData.oldEstimatesTime">
                                <div id="popover-time" class="popover-icon ml-8"></div>
                            </b-input-group-prepend>
                            <div class="mt-half" v-if="formData.estimatesTime">
                                {{ formData.estimatesTime | formatAMPM() }}</div>
                        </b-input-group>
                    </b-form-group>
                </b-col>
                <b-col cols="12">
                    <b-form-group :label="$t('paymentStatus')" :label-cols-md="colsMd">
                        <div class="mt-half">{{ selectDictLabel(payStatusOptions, formData.payStatus) }}</div>
                    </b-form-group>
                </b-col>
                <b-col cols="12">
                    <b-form-group :label="$t('paymentMethods')" :label-cols-md="colsMd">
                        <div class="mt-half" v-if="formData.payStatus != 1">{{ selectDictLabel(payTypeOption,
                            formData.payType) }}</div>
                        <div v-else class="mt-half">----</div>
                    </b-form-group>
                </b-col>
                <b-col cols="12">
                    <b-form-group :label="$t('timeofOrder')" :label-cols-md="colsMd">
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
            <div class="d-flex justify-content-between ">
                <div>
                    <h5 class="mt-0">{{ meal.mealName }}</h5>
                    <span class="mb-0 color999" v-if="meal.mealSpecification">{{ meal.mealSpecification.name }}</span>
                    <p v-for="(itemVOList, index) in meal.orderModifierInfoVOList" :key="index" class="mb-0 color999">
                        +{{ itemVOList.modifierName }} ({{ itemVOList.quantity }}份) {{ '$' +
                            parseFloat((itemVOList.totalAmount / 100).toFixed(10)) }}
                    </p>

                </div>
                <div class="aaa">
                    <div class="mr-3 font-medium-2">{{ 'x ' + meal.quantity }}</div>
                    <div class="bbb">
                        <small v-if="meal.taxFee === 0" class="text-muted"> tax exempt</small>
                        <div class="ml-2 font-medium-1">{{ '$' + parseFloat((meal.totalAmount / 100).toFixed(10)) }}
                        </div>
                    </div>
                </div>
            </div>
            <div class="color999 mt-1 word-break">{{ meal.note }}</div>
        </b-media>
        <div class="notes" v-if="formData.note">{{ $t('remark') }}: {{ formData.note }}</div>
        <div class="line mt-1"></div>
        <div class="mt-1">
            <b-form @submit.prevent id="payForm">
                <b-row>
                    <b-col cols="12" lg="4" md="4" sm="12"></b-col>
                    <b-col cols="12" lg="8" md="8" sm="12">
                        <b-table-simple class="group-table" responsive="lg" borderless>
                            <b-tr v-if="formData.discountAmount">
                                <b-td class="text-right">{{ this.$t('creditForPoint') }}</b-td>
                                <b-td>-{{ '$' + parseFloat((formData.discountAmount / 100).toFixed(10)) }}</b-td>
                            </b-tr>
                            <b-tr>
                                <b-td class="text-right">{{ this.$t('subtotal') }}</b-td>
                                <b-td>{{ '$' + parseFloat((formData.modifierAmount / 100).toFixed(10)) }}</b-td>
                            </b-tr>
                            <template>
                                <template v-if="formData.taxFeeVOList && formData.taxFeeVOList.length > 0">
                                    <b-tr v-for="(tax, index) in formData.taxFeeVOList" :key="index">
                                        <b-td class="text-right">{{ tax.taxName }} ({{ parseFloat((tax.rate * 100).toFixed(10)) }}%)</b-td>
                                        <b-td>{{ '$' + parseFloat((tax.taxFee / 100).toFixed(10)) }}</b-td>
                                    </b-tr>
                                </template>
                                <template v-else>
                                    <b-td class="text-right">{{ this.$t('tax') }}</b-td>
                                    <b-td>{{ '$' + parseFloat((formData.taxFee / 100).toFixed(10)) }}</b-td>
                                </template>
                            </template>
                            <b-tr>
                                <b-td class="text-right">{{ this.$t('tip') }}</b-td>
                                <b-td>{{ '$' + parseFloat((formData.tip / 100).toFixed(10)) }}</b-td>
                            </b-tr>
                            <b-tr>
                                <b-td class="text-right">{{ this.$t('package') }}</b-td>
                                <b-td>{{ '$' + parseFloat((formData.boxFee / 100).toFixed(10)) }}</b-td>
                            </b-tr>
                            <b-tr v-if="formData.orderType == 2">
                                <b-td class="text-right">{{ this.$t('deliveryFee') }}</b-td>
                                <b-td>{{ '$' + parseFloat((formData.deliveryFee / 100).toFixed(10)) }}</b-td>
                            </b-tr>
                            <b-tr>
                                <b-td class="text-right">{{ this.$t('convFee') }}</b-td>
                                <b-td>{{ '$' + parseFloat((formData.convFee / 100).toFixed(10)) }}</b-td>
                            </b-tr>
                            <b-tr>
                                <b-td class="text-right">{{ this.$t('displayNamePopover') }}</b-td>
                                <b-td>{{ '$' + parseFloat((formData.transactionFee / 100).toFixed(10)) }}</b-td>
                            </b-tr>
                            <b-tr>
                                <b-td class="text-right">{{ this.$t('total') }}</b-td>
                                <b-td>{{ '$' + parseFloat((formData.subTotal / 100).toFixed(10)) }}</b-td>
                            </b-tr>
                        </b-table-simple>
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
                        <b-form-group :label="$t('refundList')" :label-cols-md="colsMd">
                            <div class="mt-half">{{ formData.orderSn }}</div>
                        </b-form-group>
                    </b-col>
                    <b-col cols="12">
                        <b-form-group :label="$t('creatTime')" :label-cols-md="colsMd">
                            <div class="mt-half">{{ refundVo.createTime | formatAMPM() }}</div>
                        </b-form-group>
                    </b-col>
                    <b-col cols="12">
                        <b-form-group :label="$t('refundPrice')" :label-cols-md="colsMd">
                            <div class="mt-half">${{ parseFloat((refundVo.refundAmount /
                                100).toFixed(10)) }}</div>
                        </b-form-group>
                    </b-col>
                    <b-col cols="12">
                        <b-form-group :label="$t('refundStatus')" :label-cols-md="colsMd">
                            <div class="mt-half">{{ selectDictLabel(refundOPtions, refundVo.refundStatus) }}</div>
                        </b-form-group>
                    </b-col>
                    <b-col cols="12">
                        <b-form-group :label="$t('refundWay')" :label-cols-md="colsMd">
                            <div class="mt-half">{{ selectDictLabel(payTypeOption, refundVo.refundType) }}</div>
                        </b-form-group>
                    </b-col>
                    <b-col cols="12">
                        <b-form-group :label="$t('refundReason')" :label-cols-md="colsMd">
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
</template>
<script>
import { orderAllStatus } from '@/mixins/orderStatus'
import { formatAMPM } from '@/utils/time'

export default {
    props: {
        formData: {
            type: Object,
            dafault: () => { }
        },
        isDetailModal: {
            type: Boolean,
            default: false
        },
        colsMd: {
            type: [Number, String],
            default: 2
        }
    },
    mixins: [orderAllStatus],
    data() {
        return {
            // payInfoForm: [
            //     { label: this.$t('creditForPoint'), prop: "discountAmount" },
            //     { label: this.$t('subtotal'), prop: "modifierAmount" },
            //     { label: this.$t('tax'), prop: "taxFee" },
            //     { label: this.$t('tip'), prop: "tip" },
            //     { label: this.$t('package'), prop: "boxFee" },
            //     { label: this.$t('deliveryFee'), prop: "deliveryFee" },
            //     { label: this.$t('convFee'), prop: "convFee" },
            //     { label: this.$t('displayNamePopover'), prop: "transactionFee" },
            //     { label: this.$t('total'), prop: "subTotal" },
            // ]
        };
    },
    filters: {
        formatAMPM
    },
    // computed: {
    //     singleTax() {
    //         let taxPrice = this.formData.taxFeeVOList.map(item => {
    //             let str = `${item.taxName}(${parseFloat((item.rate * 100).toFixed(10))}%)`
    //             return str
    //         })
    //         return taxPrice.join('')
    //     }
    // }
}


</script>

<style lang="scss" scoped>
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

.text-right {
    width: 44rem;
    text-align: right;
}


.word-break {
    width: 100%;
    word-wrap: break-word;
    word-break: break-all;
}

.detailModal {
    height: 70vh;
    overflow-y: scroll;
    overflow-x: hidden;
    padding: 0 1rem;
}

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