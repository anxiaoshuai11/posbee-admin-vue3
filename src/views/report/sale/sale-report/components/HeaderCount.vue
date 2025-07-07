<template>
    <div class="header-count">
        <!-- 实收金额 -->
        <div class="common-box">
            <TextPopper :direction="'bottom'" :title="$t('reallyAmount')">
                <div class="flex-bt mb-20">
                    <span>{{ $t('cardPaymentAmount') }}</span>
                    <span>{{ dealPrice(saleCounts.paidAmountVO.cardAmount) }}</span>
                </div>
                <div class="flex-bt mb-20">
                    <span>{{ $t('cashPaymentAmount') }}</span>
                    <span>{{ dealPrice(saleCounts.paidAmountVO.cashAmount) }}</span>
                </div>
                <div class="flex-bt mb-20">
                    <span>{{ $t('giftCardPayment') }}</span>
                    <span>{{ dealPrice(saleCounts.paidAmountVO.giftCardAmount) }}</span>
                </div>
                <div class="flex-bt mb-20">
                    <span>{{ $t('onlinePaymentAmount') }}</span>
                    <span>{{ dealPrice(saleCounts.paidAmountVO.onlineAmount) }}</span>
                </div>
                <div class="flex-bt mb-20">
                    <span>{{ $t('thirdPaymentAmount') }}</span>
                    <span>{{ dealPrice(saleCounts.paidAmountVO.thirdAmount) }}</span>
                </div>
                <div class="flex-bt mb-20">
                    <span>{{ $t('otherPaymentAmount') }}</span>
                    <span>{{ dealPrice(saleCounts.paidAmountVO.otherAmount) }}</span>
                </div>
                <Liner />
                <div class="flex-bt f-24">
                    <span>{{ $t('reallyAmount') }}</span>
                    <span>{{ dealPrice(saleCounts.paidAmountVO.amountCollected) }}</span>
                </div>
            </TextPopper>
            <div class="count">{{ dealPrice(saleCounts.paidAmountVO.amountCollected) }}</div>
        </div>
        <!-- 有效订单 -->
        <div class="common-box">
            <!-- 有效订单 -->
            <TextPopper :direction="'bottom'" :title="$t('validOrder')">
                <div class="flex-bt mb-20">
                    <span>{{ $t('completeNum') }}</span>
                    <span>{{ saleCounts.orderDataVO.completeOrder }}</span>
                </div>
                <div class="flex-bt mb-20">
                    <span>{{ $t('cancelNum') }}</span>
                    <span>{{ saleCounts.orderDataVO.cancelOrder }}</span>
                </div>
                <div class="flex-bt">
                    <span>{{ $t('refundNum') }}</span>
                    <span>{{ saleCounts.orderDataVO.refundOrder }}</span>
                </div>
                <Liner />
                <div class="flex-bt">
                    <span>{{ $t('validOrder') }}</span>
                    <span>{{ saleCounts.orderDataVO.validOrders }}</span>
                </div>
                <Liner />
                <div class="flex-bt">
                    <span>{{ $t('unCompleteNum') }}</span>
                    <span>{{ saleCounts.orderDataVO.unfulfilledOrders }}</span>
                </div>
            </TextPopper>
            <div class="count">{{ saleCounts.orderDataVO.validOrders }}</div>
        </div>
        <!-- 作废订单 -->
        <div class="common-box">
            <div>{{ $t('voidOrder') }}</div>
            <div class="count">
                <div class="left">{{ saleCounts.voidOrderDataVO.orderNum }}</div>
                <div style="font-size: 20px; font-weight: 400; color: #666">{{ dealPrice(saleCounts.voidOrderDataVO.orderAmount) }}</div>
            </div>
        </div>
        <!-- 配送费用 -->
        <div class="common-box">
            <!-- 配送费用 -->
            <TextPopper :direction="'bottom'" :title="$t('deliveryFee')">
                <div class="flex-bt mb-20">
                    <span>{{ $t('takeOutDeliveryFee') }}</span>
                    <span>{{ dealPrice(saleCounts.deliveryDataVO.deliveryFee) }}</span>
                </div>
                <div class="flex-bt mb-20">
                    <span>{{ $t('deliveryTip') }}</span>
                    <span>{{ dealPrice(saleCounts.deliveryDataVO.deliveryTip) }}</span>
                </div>
                <Liner />
                <div class="flex-bt f-24">
                    <span>{{ $t('deliveryTotal') }}</span>
                    <span>{{ dealPrice(saleCounts.deliveryDataVO.deliveryAndTip) }}</span>
                </div>
            </TextPopper>
            <div class="count">{{ dealPrice(saleCounts.deliveryDataVO.deliveryAndTip) }}</div>
        </div>
    </div>
</template>
<script>
import Liner from './common/Line.vue';
import TextPopper from './common/textPopper.vue';
import { dealPrice } from '@/utils/calculate.js';
export default {
    components: { TextPopper, Liner },
    props: {
        saleCounts: {
            type: Object,
            default: () => {}
        }
    },
    methods: {
        dealPrice
    }
};
</script>
<style lang="scss" scoped>
.header-count {
    display: flex;
    gap: 20px;
    width: 100%;
    margin: 20px 0;
    font-size: 20px;
    color: #666;
    .common-box {
        background: #fff;
        flex: 1;
        padding: 20px 50px;
        .count {
            color: #695aff;
            font-size: 28px;
            margin-top: 16px;
            font-weight: 700;
            display: flex;
            align-items: center;
            .left {
                border-right: 1px solid #ededed;
                padding-right: 10px;
                margin-right: 10px;
            }
        }
    }
}

@media screen and (max-width: 750px) {
    .header-count {
        font-size: 1rem;
        gap: 7.5px;
        margin: 10px 0;
        .common-box {
            padding: 15px 20px !important;
        }
        .count {
            font-size: 1.4rem !important;
            margin-top: 10px !important;
        }
    }
    @media screen and (max-width: 750px) {
        .mb-20 {
            margin-bottom: 1rem !important;
        }
    }
}
</style>
