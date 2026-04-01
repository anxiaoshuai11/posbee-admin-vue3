<template>
    <div :class="[isDetailModal ? 'detailModal' : '']">
        <LineTitle :title="$t('orderDetail')"></LineTitle>
        <b-form @submit.prevent>
            <b-row>
                <b-col cols="12">
                    <b-form-group :label="$t('orderNumber')" :label-cols-md="colsMd">
                        <div class="mt-half">{{ formData.orderSn }}</div>
                    </b-form-group>
                </b-col>
                <b-col cols="12" v-if="formData.thirdChannelName">
                    <b-form-group :label="$t('channelNumber')" :label-cols-md="colsMd">
                        <div class="mt-half">{{ formData.channelOrderId }}</div>
                    </b-form-group>
                </b-col>
                <b-col cols="12">
                    <b-form-group :label="$t('number')" :label-cols-md="colsMd">
                        <div class="mt-half"># {{ formData.orderSort }}</div>
                    </b-form-group>
                </b-col>
                <b-col cols="12">
                    <b-form-group :label="$t('waiter')" :label-cols-md="colsMd">
                        <div class="mt-half">{{ setServerName(formData.serverName) }}</div>
                    </b-form-group>
                </b-col>
                <b-col cols="12">
                    <b-form-group :label="$t('customerInfo')" :label-cols-md="colsMd">
                        <div class="mt-half" v-if="formData.userId">
                            {{ formData.accountUsername }}
                            <span v-if="formData.accountMobile">(+1 {{ formData.accountMobile }})</span>
                        </div>
                        <div v-else class="mt-half">-</div>
                    </b-form-group>
                </b-col>
                <b-col cols="12">
                    <b-form-group :label="$t('orderWay')" :label-cols-md="colsMd">
                        <div class="mt-half">{{ formData.thirdChannelName ? formData.thirdChannelName : selectDictLabel(orderChanelOptions, formData.orderChannel) }}</div>
                    </b-form-group>
                </b-col>
                <b-col cols="12">
                    <b-form-group :label="$t('eatWay')" :label-cols-md="colsMd">
                        <div class="mt-half">{{ setOrderType(formData.orderType) }}</div>
                    </b-form-group>
                </b-col>
                <b-col cols="12">
                    <b-form-group :label="$t('orderStatus')" :label-cols-md="colsMd">
                        <div class="mt-half">{{ getOrderStatus(orderStatusOPtions, formData) }}</div>
                    </b-form-group>
                </b-col>
                <b-col cols="12" v-if="formData.orderStatus === 9 && cancelDetail.reason">
                    <b-form-group :label="$t('reasonCancellation')" :label-cols-md="colsMd">
                        <div class="mt-half">{{ cancelDetail.reason }}</div>
                    </b-form-group>
                </b-col>
                <b-col cols="12" v-if="formData.orderStatus === 9">
                    <b-form-group :label="$t('cancellationTime')" :label-cols-md="colsMd">
                        <div class="mt-half" v-if="cancelDetail">{{ Date.intlDateTimeFormat({ timestamp: cancelDetail.createTime, format: 'MM/DD/YYYY hh:mm a' }) }}</div>
                    </b-form-group>
                </b-col>
                <b-col cols="12">
                    <b-form-group :label="$t('foodCode')" :label-cols-md="colsMd">
                        <div class="mt-half" v-if="formData.orderType !== 1">{{ formData.ticketNum }}</div>
                        <div v-else class="mt-half">-</div>
                    </b-form-group>
                </b-col>
                <b-col cols="12" v-if="formData.orderType === 3 || formData.orderType === 4">
                    <b-form-group :label="$t('pickupTime')" :label-cols-md="colsMd">
                        <b-input-group class="input-group-merge" id="exampleInputEmail1">
                            <b-input-group-prepend is-text v-if="formData.oldEstimatesTime">
                                <div id="popover-time" class="popover-icon ml-8"></div>
                            </b-input-group-prepend>
                            <div class="mt-half" v-if="formData.estimatesTime">
                                {{ Date.intlDateTimeFormat({ timestamp: formData.estimatesTime, format: 'MM/DD/YYYY hh:mm a' }) }}
                            </div>
                        </b-input-group>
                    </b-form-group>
                </b-col>
                <b-col cols="12" v-if="formData.orderType === 3 || formData.orderType === 4 || formData.orderType === 14">
                    <b-form-group :label="$t('cancatInfo')" :label-cols-md="colsMd">
                        <div class="mt-half" v-if="formData.username || formData.mobile">
                            {{ formData.username }}
                            <span v-if="formData.mobile">({{ formData.mobile ? (formData.mobile[0] == '(' ? formData.mobile.slice(1, -1) : `+1 ${formData.mobile}`) : '-' }})</span>
                        </div>
                        <div class="mt-half" v-else>-</div>
                    </b-form-group>
                </b-col>
                <b-col cols="12" v-if="formData.orderType === 2">
                    <b-form-group :label="$t('harvestInfo')" :label-cols-md="colsMd">
                        <div v-if="!formData.thirdChannelName">
                            <div class="mt-half">{{ formData.address }}</div>
                            <div class="mt-half" v-if="formData.username || formData.mobile">
                                {{ formData.username }}
                                <span v-if="formData.mobile">(+1 {{ formData.mobile }})</span>
                            </div>
                        </div>
                        <div v-else>
                            <div class="mt-half">{{ formData.username ? formData.username : '-' }}</div>
                            <div class="mt-half">{{ formData.mobile ? (formData.mobile[0] == '(' ? formData.mobile.slice(1, -1) : `+1 ${formData.mobile}`) : '-' }}</div>
                            <div class="mt-half">{{ formData.address ? formData.address : '-' }}</div>
                        </div>
                    </b-form-group>
                </b-col>
                <b-col cols="12" v-if="formData.thirdChannelName && formData.thirdOrderCourier">
                    <b-form-group :label="$t('deliveryInfo')" :label-cols-md="colsMd">
                        <div>
                            <div class="mt-half">{{ formData.thirdOrderCourier.username ? formData.thirdOrderCourier.username : '-' }}</div>
                            <div class="mt-half">{{ formData.thirdOrderCourier.mobile ? formData.thirdOrderCourier.mobile : '-' }}</div>
                            <div class="mt-half">
                                {{ formData.thirdOrderCourier.arrivedTime ? Date.intlDateTimeFormat({ timestamp: formData.thirdOrderCourier.arrivedTime, format: 'MM/DD/YYYY hh:mm a' }) : '-' }}
                            </div>
                            <div class="mt-half">{{ formData.thirdOrderCourier.status ? getDeliverlyStatus(formData.thirdOrderCourier.status) : '-' }}</div>
                        </div>
                    </b-form-group>
                </b-col>
                <b-col cols="12" v-if="formData.orderType === 2">
                    <b-form-group :label="$t('estimatedDeliveryTime')" :label-cols-md="colsMd">
                        <b-input-group class="input-group-merge">
                            <b-input-group-prepend is-text v-if="formData.oldEstimatesTime">
                                <div id="popover-time" class="popover-icon ml-8"></div>
                            </b-input-group-prepend>
                            <div class="mt-half" v-if="formData.estimatesTime">
                                {{ Date.intlDateTimeFormat({ timestamp: formData.estimatesTime, format: 'MM/DD/YYYY hh:mm a' }) }}
                            </div>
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
                        <div class="mt-half" v-if="formData.payStatus != 1">
                            {{ getPayType([...payTypeOption, ...posPayTypeOption], formData) }}
                        </div>
                        <div v-else class="mt-half">-</div>
                    </b-form-group>
                </b-col>
                <b-col cols="12">
                    <b-form-group :label="$t('timeofOrder')" :label-cols-md="colsMd">
                        <div class="mt-half">{{ Date.intlDateTimeFormat({ timestamp: formData.createTime, format: 'MM/DD/YYYY hh:mm a' }) }}</div>
                    </b-form-group>
                </b-col>
                <b-col cols="12" v-if="formData.orderChannel < 0">
                    <b-form-group :label="$t('needCutlery')" :label-cols-md="colsMd">
                        <div class="mt-half">{{ formData.includeCutlery == 1 ? $t('need') : $t('noNeed') }}</div>
                    </b-form-group>
                </b-col>
            </b-row>
        </b-form>

        <LineTitle :title="$t('mealDetails')"></LineTitle>
        <p-table :data="formData.orderMealInfoVOList" class="mt-20" row-key="id" border :show-header="false" default-expand-all :tree-props="{ children: 'children', hasChildren: 'hasChildren' }">
            <p-table-column>
                <template slot-scope="{ row }">
                    <div class="flex-box">
                        <img v-show="row.image" :src="row.image" alt="" />
                        <div>
                            <h5 class="mt-0" style="word-break: keep-all">{{ row.mealName }}</h5>
                            <span class="mb-0 color999" v-if="row.mealSpecification">{{ row.mealSpecification.name }}</span>
                            <p v-for="(itemVOList, index) in row.orderModifierInfoVOList" :key="index" class="mb-0 color999">
                                +{{ itemVOList.modifierName }} ({{ itemVOList.quantity / row.quantity }}{{ $t('part') }}) {{ dealPrice(itemVOList.totalAmount / row.quantity) }}
                            </p>
                            <div v-show="row.note" class="color999 mt-1 word-break">{{ $t('remark') }}: {{ row.note }}</div>
                        </div>
                    </div>
                </template>
            </p-table-column>
            <p-table-column>
                <template slot-scope="{ row }">x {{ row.quantity }}</template>
            </p-table-column>
            <p-table-column align="right">
                <template slot-scope="{ row }">
                    <small v-if="row.taxFee === 0" class="text-muted">tax exempt</small>
                    <div class="ml-2 font-medium-1">{{ '$' + unitTotal(row) }}</div>
                </template>
            </p-table-column>
        </p-table>

        <div class="notes" v-if="formData.note">{{ $t('remark') }}: {{ formData.note }}</div>
        <div class="line mt-1"></div>
        <div class="mt-1">
            <b-form @submit.prevent id="payForm">
                <b-row>
                    <b-col cols="12" lg="4" md="4" sm="12"></b-col>
                    <b-col cols="12" lg="8" md="8" sm="12">
                        <b-table-simple class="group-table" responsive="lg" borderless>
                            <b-tr>
                                <b-td class="text-right">{{ $t('subtotal') }}</b-td>
                                <b-td>${{ smallAmount(formData) }}</b-td>
                            </b-tr>
                            <b-tr v-if="formData.discountAmount">
                                <b-td class="text-right">{{ $t('discountAmount') }}</b-td>
                                <b-td>-{{ dealPrice(formData.discountAmount) }}</b-td>
                            </b-tr>
                            <b-tr v-if="formData.orderDiscount">
                                <b-td class="text-right">{{ $t('discountAmount') }}</b-td>
                                <b-td>-{{ dealPrice(formData.orderDiscount) }}</b-td>
                            </b-tr>
                            <b-tr v-if="formData.couponDiscountPrice">
                                <b-td class="text-right">{{ $t('couponText') }}</b-td>
                                <b-td>-{{ dealPrice(formData.couponDiscountPrice) }}</b-td>
                            </b-tr>
                            <!--vip优惠/现金优惠-->
                            <b-tr v-if="formData.cashDiscount">
                                <b-td class="text-right">{{ formData.cashDiscountType === 1 ? $t('vipDiscount') : $t('cashDiscount') }}</b-td>
                                <b-td>-{{ dealPrice(formData.cashDiscount) }}</b-td>
                            </b-tr>
                            <!-- 服务费（需征税） -->
                            <b-tr v-for="(service, index) in formData.taxServiceFeeList" :key="'serviceNeddTax' + index">
                                <b-td class="text-right">
                                    {{ service.serviceFeeName }}
                                    <span v-show="service.feeType == 1">({{ divideNums(service.feeRatio, 1000) }}%)</span>
                                </b-td>
                                <b-td>{{ dealPrice(service.serviceFeePrice) }}</b-td>
                            </b-tr>
                            <!-- 税 -->
                            <template>
                                <template v-if="formData.taxFeeVOList && formData.taxFeeVOList.length > 0 && !formData.thirdChannelName">
                                    <b-tr v-for="(tax, index) in formData.taxFeeVOList" :key="index">
                                        <b-td class="text-right">{{ tax.displayName ? tax.displayName : tax.isDiy ? tax.taxName : $t(tax.nameKey) }} ({{ formatBy100(tax.rate) }}%)</b-td>
                                        <b-td>{{ dealPrice(tax.taxFee) }}</b-td>
                                    </b-tr>
                                </template>
                                <template v-else>
                                    <b-td class="text-right">{{ $t('tax') }}</b-td>
                                    <b-td>{{ dealPrice(formData.taxFee) }}</b-td>
                                </template>
                            </template>
                            <!-- 服务费 -->
                            <b-tr v-for="(service, index) in formData.noTaxServiceFeeList" :key="'service' + index">
                                <b-td class="text-right">
                                    {{ service.serviceFeeName }}
                                    <span v-show="service.feeType == 1">({{ divideNums(service.feeRatio, 1000) }}%)</span>
                                </b-td>
                                <b-td>{{ dealPrice(service.serviceFeePrice) }}</b-td>
                            </b-tr>
                            <b-tr>
                                <b-td class="text-right">
                                    {{ $t('gratuity') }}
                                    <span v-if="formData.tipPercent">({{ formData.tipPercent }}%)</span>
                                </b-td>
                                <b-td>{{ formData.orderChannel < 0 ? '$0.00' : dealPrice(formData.tip) }}</b-td>
                            </b-tr>
                            <b-tr>
                                <b-td class="text-right">
                                    {{ $t('tip') }}
                                    <span v-if="formData.paymentVOS && formData.paymentVOS[0] && formData.paymentVOS[0].tipPercent">({{ formData.paymentVOS[0].tipPercent }}%)</span>
                                </b-td>
                                <b-td>{{ formData.orderChannel < 0 ? dealPrice(formData.otherTipFee) : dealPrice(formData.otherTipFee - formData.tip) }}</b-td>
                            </b-tr>
                            <b-tr v-if="formData.thirdChannelName && formData.serviceFee > 0">
                                <b-td class="text-right">{{ $t('serviceCharge') }}</b-td>
                                <b-td>{{ dealPrice(formData.serviceFee) }}</b-td>
                            </b-tr>
                            <b-tr v-if="(formData.thirdChannelName && formData.boxFee > 0) || !formData.thirdChannelName">
                                <b-td class="text-right">{{ $t('package') }}</b-td>
                                <b-td>{{ dealPrice(formData.boxFee) }}</b-td>
                            </b-tr>
                            <b-tr v-if="formData.orderType == 2">
                                <b-td class="text-right">{{ $t('deliveryFee') }}</b-td>
                                <b-td>{{ dealPrice(formData.deliveryFee) }}</b-td>
                            </b-tr>
                            <b-tr v-if="(formData.thirdChannelName && formData.convFee > 0) || !formData.thirdChannelName">
                                <b-td class="text-right">{{ $t('convFee') }}</b-td>
                                <b-td>{{ dealPrice(formData.convFee) }}</b-td>
                            </b-tr>
                            <b-tr v-if="!formData.thirdChannelName && formData.transactionFee > 0">
                                <b-td class="text-right">{{ $t('displayNamePopover') }}</b-td>
                                <b-td>{{ dealPrice(formData.transactionFee) }}</b-td>
                            </b-tr>

                            <b-tr>
                                <b-td class="text-right">{{ $t('total') }}</b-td>
                                <b-td>{{ dealPrice(formData.subTotal) }}</b-td>
                            </b-tr>
                            <b-tr v-if="formData.paymentAmount && formData.paymentAmount > 0 && formData.payStatus != 5">
                                <b-td class="text-right">{{ $t('customerPay') }}</b-td>
                                <b-td>{{ dealPrice(formData.paymentAmount) }}</b-td>
                            </b-tr>
                        </b-table-simple>
                    </b-col>
                </b-row>
            </b-form>
        </div>
        <div class="line mt-1 mb-1"></div>
        <div v-show="formData.isPos">
            <LineTitle :title="$t('payDetails')"></LineTitle>
            <b-form @submit.prevent class="mt-1">
                <b-row v-for="(item, index) in formData.paymentVOS" :key="index">
                    <b-col cols="12">
                        <b-form-group :label-cols-md="9">
                            <template #label>
                                <span>{{ payMethod(item) }}</span>
                                <span v-show="item.cardLastNum">(****{{ item.cardLastNum }})</span>
                            </template>
                            <div class="mt-half" style="text-align: right; padding-right: 2rem">{{ dealPrice(item.userPaidAmount) }}</div>
                        </b-form-group>
                    </b-col>
                </b-row>
            </b-form>
            <div class="line mt-1 mb-1"></div>
        </div>

        <div v-if="formData.orderRefundVO && formData.orderRefundVO.length !== 0">
            <LineTitle :title="$t('refundDetails')"></LineTitle>
            <b-form @submit.prevent class="mt-1" v-for="(refundVo, index) in formData.orderRefundVO" :key="index">
                <b-row>
                    <b-col cols="12" v-show="!formData.thirdChannelName">
                        <b-form-group :label="$t('refundList')" :label-cols-md="colsMd">
                            <div class="mt-half">{{ refundVo.refundSn }}</div>
                        </b-form-group>
                    </b-col>
                    <b-col cols="12">
                        <b-form-group :label="$t('creatTime')" :label-cols-md="colsMd">
                            <div class="mt-half">{{ Date.intlDateTimeFormat({ timestamp: refundVo.createTime, format: 'MM/DD/YYYY hh:mm a' }) }}</div>
                        </b-form-group>
                    </b-col>
                    <b-col cols="12">
                        <b-form-group :label="$t('refundPrice')" :label-cols-md="colsMd">
                            <div class="mt-half">{{ dealPrice(refundVo.refundAmount) }}</div>
                        </b-form-group>
                    </b-col>
                    <b-col cols="12" v-show="!formData.thirdChannelName">
                        <b-form-group :label="$t('refundStatus')" :label-cols-md="colsMd">
                            <div class="mt-half">{{ selectDictLabel(refundOPtions, refundVo.refundStatus) }}</div>
                        </b-form-group>
                    </b-col>
                    <b-col cols="12" v-show="!formData.thirdChannelName">
                        <b-form-group :label="$t('refundWay')" :label-cols-md="colsMd">
                            <div class="mt-half">{{ refundVo.refundType === 11 ? selectDictLabel(posRefundTypeOption, refundVo.payMethod) : selectDictLabel(payTypeOption, refundVo.refundType) }}</div>
                        </b-form-group>
                    </b-col>
                    <b-col cols="12" v-show="!formData.thirdChannelName">
                        <b-form-group :label="$t('refundReason')" :label-cols-md="colsMd">
                            <div class="mt-half">{{ refundVo.refundReason }}</div>
                        </b-form-group>
                    </b-col>
                </b-row>
                <div class="line mt-1 mb-1"></div>
            </b-form>
        </div>

        <b-popover target="popover-time" triggers="hover" placement="top">
            <span>{{ $t('originalTime') }}{{ Date.intlDateTimeFormat({ timestamp: formData.oldEstimatesTime, format: 'MM/DD/YYYY hh:mm a' }) }}</span>
        </b-popover>
    </div>
</template>
<script>
import { orderAllStatus } from '@/mixins/orderStatus';
import { divideNums } from '@/utils/calculate';
import { cardBrandNormalize } from '@/mixins/cardBrandNormalize';
export default {
    props: {
        formData: {
            type: Object,
            dafault: () => {}
        },
        isDetailModal: {
            type: Boolean,
            default: false
        },
        colsMd: {
            type: [Number, String],
            default: 2
        },
        cancelDetail: {
            type: Object,
            default: () => {}
        },
        typeOptions: {
            type: Array,
            default: () => []
        }
    },
    mixins: [orderAllStatus, cardBrandNormalize],
    data() {
        return {};
    },
    methods: {
        divideNums,
        smallAmount(formData) {
            let price = Number(formData.mealAmount) + Number(formData.modifierAmount);
            return this.except100(price);
        },
        // 单品总价 单餐品+总加料项
        unitTotal(meal) {
            let unitMaterPrice;
            if (meal.orderModifierInfoVOList.length) {
                let unitMater = meal.orderModifierInfoVOList?.map((item) => item.totalAmount);
                unitMaterPrice = this.sum(unitMater) + meal.totalAmount;
            } else {
                unitMaterPrice = meal.totalAmount;
            }
            return this.except100(unitMaterPrice);
        },
        sum(arr) {
            return eval(arr.join('+'));
        },
        getDeliverlyStatus(status) {
            return {
                1: this.$t('deliveryMsg1'),
                2: this.$t('deliveryMsg2'),
                3: this.$t('deliveryMsg3'),
                4: this.$t('deliveryMsg4'),
                5: this.$t('deliveryMsg5'),
                6: this.$t('deliveryMsg6'),
                7: this.$t('deliveryMsg7')
            }[status];
        },
        getOrderStatus(options, orderInfo) {
            if (orderInfo.orderStatus == 9 && orderInfo.thirdChannelName) {
                return this.$t('cancelledThirdOrder');
            }
            return this.selectDictLabel(options, orderInfo.orderStatus);
        },
        getPayType(options, orderInfo) {
            // 三方外卖支付
            if (orderInfo.thirdChannelName) {
                return orderInfo.thirdChannelName;
            }
            // 标记支付为 pad的其他
            if (orderInfo.payType == 13) {
                return orderInfo.paymentMethod;
            }
            // 标记支付为 pos的其他
            if (orderInfo.payType == 24 && orderInfo.paymentVOS) {
                return orderInfo.paymentVOS[0].payMethodTitle;
            }
            // 组合支付特殊处理
            if (orderInfo.payType == 11 && orderInfo.multiplePayType != 0) {
                return this.selectDictLabel(options, orderInfo.multiplePayType);
            }
            if (orderInfo.payType == 0) return '-';
            return this.selectDictLabel(options, orderInfo.payType);
        },
        payMethod(item) {
            if (item.cardLastNum) {
                // 类型为银行卡
                return this.normalizeCardBrand(item.cardType);
            } else {
                // 类型不为银行卡
                return this.selectDictLabel(this.payTypeOption, item.payType);
            }
        },
        setServerName(serverName) {
            if (!serverName) {
                return '-';
            }
            return serverName === 'sys_online' ? 'Online' : serverName;
        },
        setOrderType(orderType) {
            if (!this.typeOptions || !this.typeOptions.length) {
                return '-';
            }
            const option = this.typeOptions.find((item) => {
                if (Array.isArray(item.value)) {
                    return item.value.includes(orderType);
                }
                return item.value === orderType;
            });
            return option?.label || '-';
        }
    }
};
</script>

<style lang="scss" scoped>
.flex-box {
    display: flex;
    img {
        width: 5rem;
        height: 5rem;
        margin-right: 2rem;
    }
}

.text-right {
    width: 44rem;
    text-align: right;
    width: 44rem;
    text-align: right;
}

.word-break {
    width: 100%;
    word-wrap: break-word;
    word-break: break-all;
    width: 100%;
    word-wrap: break-word;
    word-break: break-all;
}

.detailModal {
    height: 70vh;
    overflow-y: scroll;
    overflow-x: hidden;
    padding: 0 1rem;
    height: 70vh;
    overflow-y: scroll;
    overflow-x: hidden;
    padding: 0 1rem;
}

.form-control {
    border: none !important;
    border: none !important;
}

.input-group-text {
    border: none !important;
    padding: 0.438rem 0.5rem 0.438rem 1rem !important;
    border: none !important;
    padding: 0.438rem 0.5rem 0.438rem 1rem !important;
}

::v-deep .col-form-label {
    color: #999999 !important;
    color: #999999 !important;
}

#payForm ::v-deep .col-form-label {
    text-align: right !important;
    text-align: right !important;
}
</style>
