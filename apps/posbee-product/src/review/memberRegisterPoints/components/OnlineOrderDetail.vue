<template>
    <div>
        <div class="items-count">
            <div class="count" v-if="orderDetail.orderMealInfoVOList">{{ orderDetail.orderMealInfoVOList.length || 0 }} items</div>
            <div class="item-btn" @click="showItemsModalFun">View items</div>
        </div>
        <div class="items-list">
            <Cell title="Subtotal">
                <template #text>${{ numberFilter(orderDetail.mealAmount + orderDetail.modifierAmount, '00') }}</template>
            </Cell>
            <Cell title="Redeem Points" v-if="orderDetail.discountAmount">
                <template #text>-${{ yuanPrice(orderDetail.discountAmount, 2) }}</template>
            </Cell>
            <Cell title="Discount" v-if="orderDetail.orderDiscount">
                <template #text>-${{ yuanPrice(orderDetail.orderDiscount, 2) }}</template>
            </Cell>
            <Cell title="Coupon" v-if="orderDetail.couponDiscountPrice">
                <template #text>-${{ yuanPrice(orderDetail.couponDiscountPrice, 2) }}</template>
            </Cell>
            <template v-for="item in taxServiceFeeList" :key="item.serviceFeeId">
                <Cell :title="`${item.serviceFeeName} ${item.feeType == 1 ? '(' + divideNums(item.feeRatio, 1000) + '%)' : ''}`">
                    <template #text>${{ numberFilter(item.serviceFeePrice) }}</template>
                </Cell>
            </template>
            <template v-if="orderDetail.taxFeeVOList && orderDetail.taxFeeVOList.length > 0 && !orderDetail.thirdChannelName">
                <template v-for="item in orderDetail.taxFeeVOList" :key="item.taxId">
                    <Cell v-if="item.taxFee">
                        <template #title>{{ item.displayName ? item.displayName : item.isDiy ? item.taxName : $t(item.nameKey) }}({{ percentageFilter(item.rate) }})</template>
                        <template #text>${{ numberFilter(item.taxFee, '00') }}</template>
                    </Cell>
                </template>
            </template>
            <Cell title="Tax" v-else>
                <template #text>${{ numberFilter(orderDetail.taxFee, '00') }}</template>
            </Cell>
            <template v-for="item in noTaxServiceFeeList" :key="item.serviceFeeId">
                <Cell :title="`${item.serviceFeeName} ${item.feeType == 1 ? '(' + divideNums(item.feeRatio, 1000) + '%)' : ''}`">
                    <template #text>${{ numberFilter(item.serviceFeePrice) }}</template>
                </Cell>
            </template>
            <Cell v-if="orderDetail.tip">
                <template #title>
                    <span>Gratuity</span>
                    <span v-if="orderDetail.tipPercent">({{ orderDetail.tipPercent }}%)</span>
                </template>
                <template #text>{{ orderDetail.orderChannel < 0 ? '$0.00' : divide100(orderDetail.tip) }}</template>
            </Cell>
            <Cell v-if="orderDetail.otherTipFee">
                <template #title>
                    <span>Tip</span>
                    <span v-if="orderDetail.paymentVOS && orderDetail.paymentVOS[0] && orderDetail.paymentVOS[0].tipPercent">({{ orderDetail.tipPercent }}%)</span>
                </template>
                <template #text>{{ orderDetail.orderChannel < 0 ? divide100(orderDetail.otherTipFee) : divide100(orderDetail.otherTipFee - orderDetail.tip) }}</template>
            </Cell>
            <Cell title="Service Charge" v-if="orderDetail.thirdChannelName && orderDetail.serviceFee > 0">
                <template #text>${{ numberFilter(orderDetail.serviceFee, '00') }}</template>
            </Cell>
            <Cell v-if="(orderDetail.thirdChannelName && orderDetail.boxFee > 0) || !orderDetail.thirdChannelName">
                <template #title>
                    <span>Packaging Fee</span>
                    <span v-if="orderDetail.packFeePercent">({{ orderDetail.packFeePercent }}%)</span>
                </template>
                <template #text>${{ numberFilter(orderDetail.boxFee, '00') }}</template>
            </Cell>
            <Cell title="Delivery Fee" v-if="orderDetail.orderType === 2">
                <template #text>${{ numberFilter(orderDetail.deliveryFee, '00') }}</template>
            </Cell>
            <Cell title="Convenience Fee" v-if="(orderDetail.thirdChannelName && orderDetail.convFee > 0) || !orderDetail.thirdChannelName">
                <template #text>${{ numberFilter(orderDetail.convFee, '00') }}</template>
            </Cell>
            <Cell v-if="orderDetail.transactionFee">
                <template #title>
                    <div class="flex">
                        {{ orderDetail.transactionFeeName }}
                    </div>
                </template>
                <template #text>${{ numberFilter(orderDetail.transactionFee, '00') }}</template>
            </Cell>
            <div class="dash-line"></div>
            <Cell>
                <template #title>
                    <div class="total-label">Total</div>
                </template>
                <template #text>
                    <div class="total-price">${{ numberFilter(orderDetail.subTotal) }}</div>
                </template>
            </Cell>
        </div>
        <OnlineItemsModal ref="OnlineItemsModal" :orderMealInfoVOList="orderDetail.orderMealInfoVOList"></OnlineItemsModal>
    </div>
</template>

<script>
import OnlineItemsModal from './OnlineItemsModal.vue';
import Cell from './Cell.vue';
import { useSettingStore } from '@/store/setting';
import { divideNums, divide100 } from '@/utils/calculate';

export default {
    name: 'OnlineOrderDetail',
    components: {
        Cell,
        OnlineItemsModal
    },
    props: {
        orderDetail: {
            type: Object,
            default: () => ({})
        }
    },
    computed: {
        integralSettings() {
            return useSettingStore().integralSettings;
        },
        taxServiceFeeList() {
            return this.orderDetail?.serviceFeeOrderVOList?.filter((fee) => fee.isTax) || [];
        },
        noTaxServiceFeeList() {
            return this.orderDetail?.serviceFeeOrderVOList?.filter((fee) => !fee.isTax) || [];
        }
    },
    methods: {
        divideNums,
        divide100,
        percentageFilter(decimal) {
            return parseFloat((decimal * 100).toFixed(3)) + '%';
        },
        numberFilter(value, format) {
            if (value == null) return format === '00' ? '0.00' : '0';
            return Number(value).toFixed(2);
        },
        showItemsModalFun() {
            this.$refs.OnlineItemsModal.visible = true;
        }
    }
};
</script>

<style scoped lang="scss">
.items-count {
    width: 100%;
    padding-left: 20px;
    padding-right: 20px;
    box-sizing: border-box;
    margin-top: 15px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    .count {
        font-size: 14px;
        font-weight: 500;
    }
    .item-btn {
        height: 28px;
        border: 1px solid #7469f4;
        border-radius: 7px;
        padding-left: 7px;
        padding-right: 7px;
        color: #7469f4;
        display: flex;
        align-items: center;
        font-size: 12px;
        font-weight: bold;
        cursor: pointer;
    }
}
.items-list {
    padding-left: 20px;
    padding-right: 20px;
    padding-top: 8px;
    padding-bottom: 8px;
    box-sizing: border-box;

    .dash-line {
        width: 100%;
        border-bottom: 1px dashed #b7b7b7;
        margin-top: 8px;
        margin-bottom: 8px;
    }
    .total-label {
        color: #000000;
        font-weight: bold;
        font-size: 16px;
    }
    .total-price {
        color: #000000;
        font-weight: bold;
        font-size: 20px;
    }
}
</style>
