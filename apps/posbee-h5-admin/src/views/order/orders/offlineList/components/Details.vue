<template>
    <div class="detailModal">
        <LineTitle :title="$t('orderDetail')"></LineTitle>
        <div @submit.prevent class="mt-20 pl-40">
            <div class="attribute">
                <div class="key-name">{{ $t('number') }}</div>
                <div class="key-value">{{ orderInfo.orderNo ? `#${orderInfo.orderNo}` : '-' }}</div>
            </div>
            <div class="attribute">
                <div class="key-name">{{ $t('eatWay') }}/{{ $t('channel') }}</div>
                <div class="key-value">{{ setOrderType(orderInfo.type) }}/{{ selectDictLabel(orderChanelOptions, orderInfo.orderChannel) }}</div>
            </div>

            <div class="attribute">
                <div class="key-name">{{ $t('tableNumber') }}</div>
                <div class="key-value">{{ orderInfo.cardNum ? orderInfo.cardNum : '-' }}</div>
            </div>
            <div class="attribute">
                <div class="key-name">{{ $t('orderStatus') }}</div>
                <div class="key-value">{{ getDetailOrderStatusLabel() }}</div>
            </div>
            <div class="attribute">
                <div class="key-name">{{ $t('timeofOrder') }}</div>
                <div class="key-value">{{ setCreatTime(orderInfo.terminalCreatedAt) }}</div>
            </div>
            <div class="attribute">
                <div class="key-name">{{ $t('orderRemark') }}</div>
                <div class="key-value">{{ orderInfo.note ? orderInfo.note : '-' }}</div>
            </div>
            <div class="attribute">
                <div class="key-name">{{ $t('waiter') }}</div>
                <div class="key-value">{{ orderInfo.username }}</div>
            </div>
            <div class="line mt-1 mb-1"></div>
            <div class="attribute">
                <div class="key-name">{{ $t('pickupTime') }}</div>
                <div class="key-value">{{ $t('immediatelyPickup') }}</div>
            </div>
            <div class="attribute">
                <div class="key-name">{{ $t('customerInfo') }}</div>
                <div class="key-value">{{ orderInfo.customerName ? orderInfo.customerName : '-' }}{{ orderInfo.customerMobile ? ` +1 ${orderInfo.customerMobile}` : '-' }}</div>
            </div>
            <div class="attribute" v-if="orderInfo.deliveryAddress">
                <div class="key-name">{{ $t('deliveryAddress') }}</div>
                <div class="key-value">
                    <span>{{ orderInfo.deliveryAddress }}</span>
                    <span v-if="orderInfo.clientSupplementAddress">({{ orderInfo.clientSupplementAddress }})</span>
                </div>
            </div>
        </div>

        <LineTitle :title="$t('mealDetails')"></LineTitle>
        <div class="table-thead mt-20">
            <div class="th-td w-70">{{ $t('index') }}</div>
            <div class="th-td w-250">{{ $t('dishName') }}</div>
            <div class="th-td w-70">{{ $t('amount') }}</div>
            <div class="th-td w-70" v-if="!orderInfo.customerId">{{ $t('unitPrice') }}</div>
            <div class="th-td w-70" v-if="orderInfo.customerId">{{ $t('totalPrice') }}</div>
            <div class="th-td w-70" v-if="!orderInfo.customerId">{{ $t('price') }}</div>
        </div>
        <div class="my-1" v-for="(meal, index) in itemInfos" :key="index">
            <div class="d-flex justify-content-between" :class="{ returnedMeal: meal.dishType === 1 }">
                <div class="w-70">{{ index + 1 }}</div>
                <div class="w-250">
                    <div class="goods-name">
                        <span>{{ setMealName(meal) }}</span>
                        <span v-show="meal.skuName">({{ setSkuName(meal) }})</span>
                        <div v-show="meal.isTogo">
                            <el-tag class="togo">{{ meal.togoName || '' }}</el-tag>
                        </div>
                    </div>
                    <OrderAttrDisplay :attr-items="meal.attrItems"></OrderAttrDisplay>
                </div>
                <div class="w-70">{{ meal.quantity }}</div>
                <div class="w-70" v-if="!orderInfo.customerId">${{ meal.price }}</div>
                <div class="th-td w-70" v-if="orderInfo.customerId">{{ meal.price }}</div>
                <div class="w-70" v-if="!orderInfo.customerId">${{ meal.sumPrice }}</div>
            </div>
            <div class="discount" v-show="meal.foodDiscountSumPrice">
                <span>
                    <span class="mr-20">{{ meal.foodDiscountPercent }}%OFF</span>
                    <span>{{ meal.foodDiscountReason }}</span>
                </span>

                <span>-${{ meal.foodDiscountSumPrice }}</span>
            </div>
        </div>
        <div class="line mt-1"></div>
        <div class="mt-1">
            <b-form @submit.prevent id="payForm">
                <b-row>
                    <b-col cols="12" lg="4" md="4" sm="12"></b-col>
                    <b-col cols="12" lg="8" md="8" sm="12">
                        <b-table-simple class="group-table" responsive="lg" borderless>
                            <div>
                                <b-tr>
                                    <b-td class="text-right">{{ $t('subtotal') }}</b-td>
                                    <b-td class="text-right">${{ subTotalInfo.subTotal }}</b-td>
                                </b-tr>
                                <b-tr v-if="subTotalInfo.pointDeductPrice">
                                    <b-td class="text-right">{{ $t('equalPoints') }}</b-td>
                                    <b-td class="text-right">-${{ subTotalInfo.pointDeductPrice }}</b-td>
                                </b-tr>
                                <b-tr v-if="subTotalInfo.discountPrice">
                                    <b-td class="text-right">{{ $t('discountMoney') }}</b-td>
                                    <b-td class="text-right">-${{ subTotalInfo.discountPrice }}</b-td>
                                </b-tr>
                                <!-- 现金优惠-->
                                <b-tr v-if="orderInfo.cashDiscount && orderInfo.cashDiscountType !== 1">
                                    <b-td class="text-right">{{ $t('cashDiscount') }}</b-td>
                                    <b-td class="text-right">-${{ orderInfo.cashDiscount }}</b-td>
                                </b-tr>
                                <!-- 服务费（需征税） -->
                                <b-tr v-for="(service, index) in taxServiceFeeList" :key="'serviceNeedTax' + index">
                                    <b-td class="text-right">
                                        {{ service.serviceFeeName }}
                                        <span v-show="service.feeType == 1">({{ divideNums(service.feeRatio, 1000) }}%)</span>
                                    </b-td>
                                    <b-td class="text-right">{{ service.serviceFeePrice }}</b-td>
                                </b-tr>
                                <div v-if="taxList.length">
                                    <b-tr v-for="(tax, index) in taxList" :key="index">
                                        <b-td class="text-right">{{ setTax(tax) }}({{ formatBy100(tax.taxRate) }}%)</b-td>
                                        <b-td class="text-right">${{ except100(tax.taxAmount) }}</b-td>
                                    </b-tr>
                                </div>
                                <b-tr v-else>
                                    <b-td class="text-right">{{ this.$t('tax') }}</b-td>
                                    <b-td class="text-right">${{ subTotalInfo.taxPrice }}</b-td>
                                </b-tr>
                                <!-- 服务费 -->
                                <b-tr v-for="(service, index) in noTaxServiceFeeList" :key="'service' + index">
                                    <b-td class="text-right">
                                        {{ service.serviceFeeName }}
                                        <span v-show="service.feeType == 1">({{ divideNums(service.feeRatio, 1000) }}%)</span>
                                    </b-td>
                                    <b-td class="text-right">${{ service.serviceFeePrice }}</b-td>
                                </b-tr>
                                <b-tr v-if="subTotalInfo.tipGPrice">
                                    <b-td class="text-right">G-tip</b-td>
                                    <b-td class="text-right">${{ subTotalInfo.tipGPrice }}</b-td>
                                </b-tr>
                                <b-tr v-if="hasCheckout">
                                    <b-td class="text-right">{{ $t('tip') }}</b-td>
                                    <b-td class="text-right">${{ subTotalInfo.tipPrice }}</b-td>
                                </b-tr>
                                <b-tr v-if="subTotalInfo.convFee">
                                    <b-td class="text-right">{{ $t('platformFee') }}</b-td>
                                    <b-td class="text-right">${{ subTotalInfo.convFee }}</b-td>
                                </b-tr>
                                <b-tr v-if="subTotalInfo.packagePrice">
                                    <b-td class="text-right">{{ $t('package') }}</b-td>
                                    <b-td class="text-right">${{ subTotalInfo.packagePrice }}</b-td>
                                </b-tr>
                                <b-tr v-if="subTotalInfo.deliveryPrice">
                                    <b-td class="text-right">{{ $t('deliveryFee') }}</b-td>
                                    <b-td class="text-right">${{ subTotalInfo.deliveryPrice }}</b-td>
                                </b-tr>
                                <b-tr v-if="subTotalInfo.totalCardFee">
                                    <b-td class="text-right">{{ $t('displayNamePopover') }}</b-td>
                                    <b-td class="text-right">${{ subTotalInfo.totalCardFee }}</b-td>
                                </b-tr>

                                <b-tr v-if="orderInfo.status === 2 || orderInfo.status === 10">
                                    <b-td class="text-right">{{ $t('orderAmount_2') }}</b-td>
                                    <b-td class="text-right">${{ subTotalInfo.price }}</b-td>
                                </b-tr>
                                <b-tr v-else>
                                    <b-td class="text-right">{{ $t('total') }}</b-td>
                                    <b-td class="text-right">${{ hasCheckout ? subTotalInfo.actualPrice : subTotalInfo.price }}</b-td>
                                </b-tr>
                            </div>
                            <div v-if="isPartyPay">
                                <b-tr>
                                    <b-td class="text-right">{{ $t('cardPrice') }}</b-td>
                                    <b-td class="text-right">${{ subTotalInfo.cardPrice }}</b-td>
                                </b-tr>
                                <b-tr>
                                    <b-td class="text-right">{{ $t('cashPrice') }}</b-td>
                                    <b-td class="text-right">${{ subTotalInfo.cashPrice }}</b-td>
                                </b-tr>
                                <b-tr>
                                    <b-td class="text-right">{{ $t('remainingCardPrice') }}</b-td>
                                    <b-td class="text-right">${{ subTotalInfo.remainingCardPrice }}</b-td>
                                </b-tr>
                                <b-tr>
                                    <b-td class="text-right">{{ $t('remainingCashPrice') }}</b-td>
                                    <b-td class="text-right">${{ subTotalInfo.remainingCashPrice }}</b-td>
                                </b-tr>
                            </div>
                        </b-table-simple>
                    </b-col>
                </b-row>
            </b-form>
        </div>
        <!-- 付款详情 -->
        <div v-if="paymentInfos.length">
            <LineTitle :title="$t('paymentDetail')"></LineTitle>
            <div class="table-thead mt-20">
                <div class="th-td w-172 pl-12">{{ $t('paymentMethods') }}</div>
                <div class="th-td w-90">{{ $t('payAmount_2') }}</div>
                <div class="th-td w-90">{{ $t('tip') }}</div>
                <div class="th-td w-90">{{ $t('dayTime') }}</div>
                <div class="th-td w-90">{{ $t('operator') }}</div>
                <div class="th-td w-136">{{ $t('remark') }}</div>
            </div>
            <div class="my-1" v-for="(item, index) in paymentInfos" :key="index">
                <div class="d-flex justify-content-between" :class="{ refund: item.type === 2, void: item.type === 3 }">
                    <div class="w-172 pl-12" :class="{ refund: false, void: false }">
                        <span>{{ payMethod(item) || '-' }}</span>
                        <span v-show="item.cardLastNum">(****{{ item.cardLastNum }})</span>
                        <el-tag size="mini" type="danger" v-show="item.type === 2">{{ $t('refunded') }}</el-tag>
                    </div>
                    <div class="w-90">
                        <span v-show="item.type === 2">-</span>
                        ${{ item.payPrice }}
                    </div>
                    <div class="w-90">
                        <span v-if="item.type === 1 && item.cardLastNum && item.payMethod != 8">${{ item.tipPrice }}</span>
                        <span v-else>-</span>
                    </div>
                    <div class="w-90">{{ setCreatTime(item.terminalCreatedAt) }}</div>
                    <div class="w-90 tr-td">{{ item.username }}</div>
                    <div class="w-136">{{ item.refundReason ? item.refundReason : '-' }}</div>
                </div>
            </div>
        </div>
        <div v-if="orderInfo.status === 10">
            <div class="line mt-1 mb-1"></div>
            <LineTitle :title="$t('cancellationInfo')"></LineTitle>
            <div @submit.prevent class="mt-20 pl-40">
                <div class="attribute">
                    <div class="key-name">{{ $t('reasonCancellation') }}</div>
                    <div class="key-value">{{ orderInfo.backNote ? orderInfo.backNote : '-' }}</div>
                </div>
                <div class="attribute">
                    <div class="key-name">{{ $t('cancellationTime') }}</div>
                    <div class="key-value">{{ setCreatTime(orderInfo.backTime) }}</div>
                </div>

                <div class="attribute">
                    <div class="key-name">{{ $t('operator') }}</div>
                    <div class="key-value">{{ orderInfo.backUsername ? orderInfo.backUsername : '-' }}</div>
                </div>
            </div>
        </div>
    </div>
</template>
<script>
import { orderAllStatus } from '@/mixins/offlineOrderStatus';
import { cardBrandNormalize } from '@/mixins/cardBrandNormalize';
import OrderAttrDisplay from '@/components/OrderAttrDisplay.vue';
import { mapState } from 'vuex';
import { divideNums } from '@/utils/calculate';

export default {
    components: { OrderAttrDisplay },
    props: {
        itemInfos: {
            type: Array,
            dafault: () => []
        },
        orderInfo: {
            type: Object,
            dafault: () => {}
        },
        taxServiceFeeList: {
            type: Array,
            dafault: () => []
        },
        noTaxServiceFeeList: {
            type: Array,
            dafault: () => []
        },
        subTotalInfo: {
            type: Object,
            dafault: () => {}
        },
        taxList: {
            type: Array,
            dafault: () => []
        },
        paymentInfos: {
            type: Array,
            dafault: () => []
        },
        colsMd: {
            type: [Number, String],
            default: 2
        },
        typeOptions: {
            type: Array,
            default: () => []
        }
    },
    mixins: [orderAllStatus, cardBrandNormalize],
    computed: {
        ...mapState('app', ['systemLanguage']),
        isPartyPay() {
            return (this.orderInfo.status === -11 || this.orderInfo.status === -12) && this.subTotalInfo.posTransactionFeeEnable;
        },
        hasCheckout() {
            return this.orderInfo.status === 1;
        }
    },
    data() {
        return {
            langCode: localStorage.getItem('posbee_lang')
        };
    },
    methods: {
        divideNums,
        setCreatTime(terminalCreatedAt) {
            if (!terminalCreatedAt) return '-';
            const hhss = Date.intlDateTimeFormat({ timestamp: new Date(terminalCreatedAt).getTime(), format: 'hh:mm:ss a' });
            const year = Date.intlDateTimeFormat({ timestamp: new Date(terminalCreatedAt).getTime(), format: 'MM/DD/YYYY' });
            return `${year} ${hhss}`;
        },
        setMealName(meal) {
            if (this.langCode === 'zh-hans') {
                return meal.enName || meal.goodsName;
            }
            return meal.goodsName;
        },
        setSkuName(meal) {
            if (this.langCode === 'zh-hans') {
                return meal.skuCnName || meal.skuName;
            }
            return meal.skuName;
        },
        payMethod(item) {
            if (this.selectDictLabel(this.payTypeListOption, item.payMethodTitle) === this.$t('bankCard_2')) {
                // 类型为银行卡
                return this.normalizeCardBrand(item.cardType);
            } else {
                // 类型不为银行卡
                return this.selectDictLabel(this.payTypeListOption, item.payMethodTitle);
            }
        },
        setTax(tax) {
            return tax.displayName ? tax.displayName : this.$t(tax.nameKey);
        },
        setOrderType(orderType) {
            if (!this.typeOptions || !this.typeOptions.length) {
                return '-';
            }
            const tar = {
                1: 1,
                2: 2,
                4: 1,
                10: 1,
                11: 11,
                12: 12,
                13: 2
            };
            const num = tar[orderType];
            const option = this.typeOptions.find((item) => item.value == num);
            return option?.label || '-';
        },
        getDetailOrderStatusLabel() {
            return this.getOfflineOrderDisplayLabel(this.orderInfo);
        }
    }
};
</script>

<style lang="scss" scoped>
.w-70 {
    width: 70px;
    text-align: center;
}
.w-125 {
    width: 125px;
}
.w-250 {
    width: 250px;
}

.togo {
    font-size: 12px;
    height: 20px;
    font-weight: 400;
    line-height: 18px;
}

.returnedMeal {
    color: #999999;
    text-decoration: line-through;
}
.refund {
    color: #f55a56;
}
.void {
    color: #f55a56;
    text-decoration: line-through;
}
.goods-name {
    margin-bottom: 5px;
    font-size: 16px;
    font-weight: 600;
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
    .attribute {
        margin-bottom: 20px;
        display: flex;
        .key-name {
            width: 230px;
        }
        .key-value {
        }
    }
}
.discount {
    margin-left: 98px;
    padding: 5px 10px 5px 20px;
    display: flex;
    justify-content: space-between;
    color: #d18f3b;
    background: #fff5e0;
    border-radius: 5px;
}
.table-thead {
    height: 50px;
    display: flex;
    justify-content: space-between;
    background-color: #f3f2f7;
    .th-td {
        line-height: 50px;
    }
}
.tr-td {
    white-space: normal;
    word-break: break-all;
    overflow-wrap: break-word;
}
</style>
