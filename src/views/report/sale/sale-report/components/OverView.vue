<template>
    <div class="mobile-box">
        <Title :title="title" />
        <b-table-simple outlined borderless>
            <b-thead>
                <b-tr>
                    <b-th class="col-two th-font">{{ $t('project') }}</b-th>
                    <b-th class="th-font alignRight">{{ $t('reportAmount') }}</b-th>
                </b-tr>
            </b-thead>
            <b-tbody>
                <!--总销售额-->
                <b-tr class="tr-style bold-tr">
                    <b-td class="col-two">
                        <TextPopper :title="$t('sumSales')">
                            <div class="w-600">{{ $t('totalAmountTips') }}</div>
                        </TextPopper>
                    </b-td>
                    <b-td class="alignRight">{{ dealPrice(saleDatas.totalAmount) }}</b-td>
                </b-tr>
                <!--总折扣-->
                <b-tr class="tr-style">
                    <b-td class="col-two">
                        <span v-if="discountDetail.length == 0">{{ $t('totalAccount') }}</span>
                        <!-- 总折扣 -->
                        <TextPopper v-else :title="$t('totalAccount')">
                            <div class="w-700">
                                <div class="flex-bt tip-box">
                                    <div>{{ $t('name') }}</div>
                                    <div>{{ $t('orderCount') }}</div>
                                    <!-- <div>{{ $t('count') }}</div> -->
                                    <div>{{ $t('accountAmount') }}</div>
                                </div>
                                <Liner />
                                <div v-for="(item, index) in discountDetail" :key="index">
                                    <Liner v-if="['合计', 'Total'].includes(item.discountName)" />
                                    <div class="flex-bt tip-box mb-20">
                                        <div class="flex-full">{{ item.discountName }}</div>
                                        <div>{{ item.orderNum }}</div>
                                        <!-- <div>{{ item.num }}</div> -->
                                        <div>{{ dealPrice(item.discount) }}</div>
                                    </div>
                                </div>
                            </div>
                        </TextPopper>
                    </b-td>
                    <b-td class="alignRight">
                        <span class="red">-{{ dealPrice(saleDatas.discountAmount) }}</span>
                    </b-td>
                </b-tr>
                <!--退款-->
                <b-tr class="tr-style">
                    <b-td class="col-two">
                        <TextPopper :title="$t('refund')">
                            <div class="flex-bt tip-box mb-20">
                                <div>{{ $t('cardRefund') }}</div>
                                <div>-{{ dealPrice(refundDetail.cardRefund) }}</div>
                            </div>
                            <div class="flex-bt tip-box">
                                <div>{{ $t('cashRefund') }}</div>
                                <div>-{{ dealPrice(refundDetail.cashRefund) }}</div>
                            </div>
                            <Liner />
                            <div class="flex-bt tip-box">
                                <div class="flex-full">{{ $t('onlineRefund') }}</div>
                                <div>-{{ dealPrice(refundDetail.onlineRefund) }}</div>
                            </div>
                            <div class="right-tips" v-if="refundDetail.onlineRefunding > 0">{{ $t('abountRefunding') }} -{{ dealPrice(refundDetail.onlineRefunding) }}</div>
                            <Liner />
                            <div class="flex-bt tip-box">
                                <div class="flex-full">{{ $t('thirdMark') }}</div>
                                <div>-{{ dealPrice(refundDetail.thirdMarkRefund) }}</div>
                            </div>
                            <Liner />
                            <div class="flex-bt tip-box">
                                <div class="flex-full">{{ $t('refundTotal') }}</div>
                                <div>-{{ dealPrice(refundDetail.totalRefund) }}</div>
                            </div>
                        </TextPopper>
                    </b-td>
                    <b-td class="alignRight">
                        <span class="red">-{{ dealPrice(saleDatas.refundAmount) }}</span>
                    </b-td>
                </b-tr>
                <!--净销售额-->
                <b-tr class="tr-style bold-tr">
                    <b-td class="col-two">
                        <TextPopper lightTitle :title="$t('netSales')">
                            <div class="w-600">{{ $t('netSalesTips') }}</div>
                        </TextPopper>
                    </b-td>
                    <b-td class="alignRight">{{ dealPrice(saleDatas.netSalesFee) }}</b-td>
                </b-tr>
                <!-- 税 -->
                <b-tr class="tr-style" v-for="(item, index) in taxDetail" :key="index">
                    <b-td class="col-two">
                        <span>{{ item.taxName }}</span>
                    </b-td>
                    <b-td class="alignRight">
                        <span>{{ dealPrice(item.taxFeeAmount) }}</span>
                    </b-td>
                </b-tr>
                <!-- 含税销售额 -->
                <b-tr class="tr-style bold-tr">
                    <b-td class="col-two">
                        <TextPopper :title="$t('taxNetSales')">
                            <div>{{ $t('taxNetSalesTips') }}</div>
                        </TextPopper>
                    </b-td>
                    <b-td class="alignRight">
                        <span>{{ dealPrice(saleDatas.netSalesFee + saleDatas.taxAmount) }}</span>
                    </b-td>
                </b-tr>
                <!--刷卡费-->
                <b-tr class="tr-style" v-if="saleDatas.transactionFee > 0">
                    <b-td class="col-two">
                        <TextPopper :title="$t('cardFee')">
                            <div class="w-500">
                                <div class="flex-bt tip-box">
                                    <div style="width: 30%">{{ $t('reportCardType') }}</div>
                                    <div style="width: 20%">{{ $t('strokeCount') }}</div>
                                    <div style="width: 50%">{{ $t('reportAmount') }}</div>
                                </div>
                                <Liner />
                                <div v-for="(item, index) in cardDetail" :key="index">
                                    <Liner v-if="['合计', 'Total'].includes(item.cardType)" />
                                    <div class="flex-bt tip-box mb-20" :class="['合计', 'Total'].includes(item.cardType) ? 'f-20' : ''">
                                        <div style="width: 30%">{{ item.cardType }}</div>
                                        <div style="width: 20%">{{ item.orderNum ? item.orderNum : '-' }}</div>
                                        <div style="width: 50%; display: flex; flex-direction: column; align-items: flex-end">
                                            <span>
                                                {{ dealPrice(item.totalAmount) }}
                                            </span>
                                            <span style="color: red; font-size: 13px" v-show="item.sortOrder == 1 && item.refundAmount > 0">
                                                {{ dealPrice(item.actualAmount) }}({{ $t('reportRefund') }} {{ dealPrice(item.refundAmount) }})
                                            </span>
                                        </div>
                                    </div>
                                    <Liner v-if="['合计', 'Total'].includes(item.cardType)" />
                                </div>
                            </div>
                        </TextPopper>
                    </b-td>
                    <b-td class="alignRight">
                        <span>{{ dealPrice(saleDatas.transactionFee) }}</span>
                    </b-td>
                </b-tr>
                <!-- 小费 -->
                <b-tr class="tr-style">
                    <b-td class="col-two">
                        <TextPopper :title="$t('tip')">
                            <div class="flex-bt tip-box mb-20">
                                <div>{{ $t('cardTip') }}</div>
                                <div>{{ dealPrice(tipDetail.cardTip) }}</div>
                            </div>
                            <div class="flex-bt tip-box mb-20">
                                <div>{{ $t('onlineTip') }}</div>
                                <div>{{ dealPrice(tipDetail.onlineTip) }}</div>
                            </div>
                            <div class="flex-bt tip-box mb-20">
                                <div>{{ $t('cashTips') }}</div>
                                <div>{{ dealPrice(tipDetail.cashTip) }}</div>
                            </div>
                            <div class="flex-bt tip-box">
                                <div class="flex-full">{{ $t('thirdTip') }}</div>
                                <div>{{ dealPrice(tipDetail.thirdTip) }}</div>
                            </div>
                            <Liner />
                            <div class="flex-bt tip-box f-20">
                                <div>{{ $t('cashTip') }}</div>
                                <div>{{ dealPrice(tipDetail.totalTip) }}</div>
                            </div>
                        </TextPopper>
                    </b-td>
                    <b-td class="alignRight">
                        <span>{{ dealPrice(saleDatas.tipFee) }}</span>
                    </b-td>
                </b-tr>
                <!--Grantuity-->
                <b-tr class="tr-style" v-if="saleDatas.tipGPrice > 0">
                    <b-td class="col-two">
                        <TextPopper :title="gratuityAlias">
                            <div class="w-600">{{ $t('GrantuityTips') }}</div>
                        </TextPopper>
                    </b-td>
                    <b-td class="alignRight">{{ dealPrice(saleDatas.tipGPrice) }}</b-td>
                </b-tr>
                <!--其他费用-->
                <b-tr class="tr-style" v-if="saleDatas.feeAmount > 0">
                    <b-td class="col-two">
                        <TextPopper :title="$t('otherFee')">
                            <div class="w-500">
                                <div class="flex-bt tip-box">
                                    <div>{{ $t('project') }}</div>
                                    <div>{{ $t('strokeCount') }}</div>
                                    <div>{{ $t('reportAmount') }}</div>
                                </div>
                                <Liner />
                                <div class="flex-bt tip-box mb-20">
                                    <div>{{ $t('packageFee') }}</div>
                                    <div>{{ otherFeeDetail.boxFee.orderNum }}</div>
                                    <div>{{ dealPrice(otherFeeDetail.boxFee.orderAmount) }}</div>
                                </div>
                                <div class="flex-bt tip-box mb-20">
                                    <div>{{ $t('SentFee') }}</div>
                                    <div>{{ otherFeeDetail.deliveryFee.orderNum }}</div>
                                    <div>{{ dealPrice(otherFeeDetail.deliveryFee.orderAmount) }}</div>
                                </div>
                                <div class="flex-bt tip-box mb-20">
                                    <div>{{ $t('platformFee') }}</div>
                                    <div>{{ otherFeeDetail.conFee.orderNum }}</div>
                                    <div>{{ dealPrice(otherFeeDetail.conFee.orderAmount) }}</div>
                                </div>
                                <div class="flex-bt tip-box">
                                    <div>{{ $t('serviceFee') }}</div>
                                    <div>{{ otherFeeDetail.serviceFee.orderNum }}</div>
                                    <div>{{ dealPrice(otherFeeDetail.serviceFee.orderAmount) }}</div>
                                </div>
                                <Liner />
                                <div class="flex-bt tip-box f-20">
                                    <div>{{ $t('total') }}</div>
                                    <div>{{ otherFeeDetail.totalFee.orderNum }}</div>
                                    <div>{{ dealPrice(otherFeeDetail.totalFee.orderAmount) }}</div>
                                </div>
                            </div>
                        </TextPopper>
                    </b-td>
                    <b-td class="alignRight">
                        <span>{{ dealPrice(saleDatas.feeAmount) }}</span>
                    </b-td>
                </b-tr>
                <!--礼品卡-->
                <b-tr class="tr-style" v-show="showGiftCard" v-if="saleDatas.giftCardAmount > 0">
                    <b-td class="col-two">
                        <TextPopper :title="$t('giftCard')">
                            <div class="w-400">{{ $t('giftCardTips') }}</div>
                        </TextPopper>
                    </b-td>
                    <b-td class="alignRight">{{ dealPrice(saleDatas.giftCardAmount) }}</b-td>
                </b-tr>
                <!-- 历史订单 -->
                <b-tr class="tr-style" v-if="historyDetail">
                    <b-td class="col-two">
                        <!-- 历史订单详情 -->
                        <TextPopper :title="$t('historyOrder')">
                            <div class="flex-bt mb-20">
                                <div>{{ $t('oldTicketPayment') }}</div>
                                <div>{{ dealPrice(historyDetail.hisOrderAmount) }}</div>
                            </div>
                            <div class="flex-bt">
                                <div>{{ $t('oldTicketRefund') }}</div>
                                <div>{{ dealPrice(historyDetail.hisOrderRefundAmount) }}</div>
                            </div>
                            <Liner />
                            <div class="flex-bt">
                                <div class="flex-full">{{ $t('free') }}</div>
                                <div>{{ dealPrice(historyDetail.hisOrderFreeAmount) }}</div>
                            </div>
                        </TextPopper>
                    </b-td>
                    <b-td class="alignRight">{{ dealPrice(saleDatas.hisOrderAmount) }}</b-td>
                </b-tr>
                <!-- 实收金额 -->
                <b-tr class="tr-style bold-tr">
                    <b-td class="col-two">
                        <TextPopper :title="$t('reallyAmount')">
                            <div class="w-600">{{ $t('reallyAmountTips') }}</div>
                        </TextPopper>
                    </b-td>
                    <b-td class="alignRight">
                        <span>{{ dealPrice(saleDatas.amountCollected) }}</span>
                    </b-td>
                </b-tr>
                <!-- 钱箱金额 -->
                <b-tr class="tr-style bold-tr">
                    <b-td class="col-two">
                        <TextPopper :title="$t('cashBoxAmount')">
                            <div class="w-600">{{ $t('cashBoxAmountTips') }}</div>
                        </TextPopper>
                    </b-td>
                    <b-td class="alignRight">
                        <span>{{ dealPrice(saleDatas.cashAmount) }}</span>
                    </b-td>
                </b-tr>
            </b-tbody>
        </b-table-simple>
    </div>
</template>

<script>
import Liner from './common/Line.vue';
import TextPopper from './common/textPopper.vue';
import Title from './common/Title.vue';
import { dealPrice } from '@/utils/calculate';
import { get_gratuity_setting } from '@/api/modules/pay';
import { get_over_view, report_hisorder_detail, report_sale_tax, get_card_detail, get_tip_detail, get_discount_detail, get_other_detail, get_refund_detail } from '@/api/modules/report';
import i18n from '@/libs/i18n';
import { mapState } from 'vuex';
export default {
    components: { Title, TextPopper, Liner },
    props: {
        params: {
            type: Object,
            default: {}
        },
        title: {
            type: String,
            default: i18n.t('saleOverview')
        }
    },
    data() {
        return {
            saleDatas: {},
            refundDetail: {},
            discountDetail: [],
            cardDetail: [],
            otherFeeDetail: {
                boxFee: {
                    orderAmount: 0,
                    orderNum: 0
                },
                conFee: {
                    orderAmount: 0,
                    orderNum: 0
                },
                deliveryFee: {
                    orderAmount: 0,
                    orderNum: 0
                },
                serviceFee: {
                    orderAmount: 0,
                    orderNum: 0
                },
                totalFee: {
                    orderAmount: 0,
                    orderNum: 0
                }
            },
            taxDetail: [],
            tipDetail: {},
            historyDetail: null,
            gratuityAlias: 'Gratuity'
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        showGiftCard() {
            return this.params.orderWay.some((val) => val === '' || val === 2);
        }
    },
    methods: {
        dealPrice,
        async getPagesData() {
            //获取Gratuity name的自定义名称
            get_gratuity_setting({ merchantId: this.merchantDetail.merchantId }).then((res) => {
                if (res?.gratuityAlias) {
                    this.gratuityAlias = res?.gratuityAlias;
                }
            });
            const params = {
                startTime: this.params.startTime,
                endTime: this.params.endTime,
                orderType: this.params.mealType.join(','),
                merchantId: this.merchantDetail.merchantId,
                orderChannel: this.params.orderWay.join(','),
                operatorId: this.params.operatorId
            };
            get_over_view(params).then((saleDatas) => {
                this.saleDatas = saleDatas ?? {};
            }); // 销售概览

            report_sale_tax(params).then((taxDetail) => {
                this.taxDetail = taxDetail ?? [];
            }); // 税详情

            get_card_detail(params).then((cardDetail) => {
                this.cardDetail = cardDetail ?? [];
            }); // 刷卡费详情

            get_tip_detail(params).then((tipDetail) => {
                this.tipDetail = tipDetail ?? {};
            }); // 小费详情

            get_discount_detail(params).then((discountDetail) => {
                this.discountDetail = discountDetail ?? [];
            }); // 折扣详情

            get_other_detail(params).then((otherFeeDetail) => {
                if (otherFeeDetail) this.otherFeeDetail = otherFeeDetail;
            }); // 其他费用详情

            get_refund_detail(params).then((refundDetail) => {
                this.refundDetail = refundDetail ?? {};
            }); // 退款信息详情

            await report_hisorder_detail(params).then((historyDetail) => {
                this.historyDetail = historyDetail; // 这个就是要null
            }); // 历史订单详情

            this.$emit('nextGo', params); // 继续走外面下面的接口
        }
    }
};
</script>

<style scoped lang="scss">
@import '../scss/common.scss';
.right-tips {
    color: #9b9b9b;
    text-align: right;
    font-size: 16px;
    margin-top: 5px;
}
.red {
    color: #fb5f58;
}
.f-20 {
    font-size: 20px;
}

.bg-695AFF {
    background-color: #695aff !important;
}

.flex-bt {
    display: flex;
    justify-content: space-between;
}

.flex-full {
    flex: 1;
}

.tip-box {
    color: #4a4a4a;
    font-weight: 500;
    div {
        width: 33%;
        display: flex;
        align-items: center;
        justify-content: center;
        text-align: justify;
    }
    div:first-child {
        justify-content: flex-start;
    }
    div:last-child {
        justify-content: flex-end;
    }
}

.redClass {
    color: red;
}

.w-500 {
    width: 500px;
}

.w-600 {
    width: 600px;
}

.w-700 {
    width: 700px;
}

@media screen and (max-width: 750px) {
    .w-500 {
        width: unset !important;
    }

    .w-600 {
        width: unset !important;
    }
    .w-700 {
        width: unset !important;
    }
    .mb-20 {
        margin-bottom: 1rem !important;
    }

    .f-20 {
        font-size: 1rem;
    }

    .right-tips {
        font-size: 0.8rem;
    }
}
</style>
