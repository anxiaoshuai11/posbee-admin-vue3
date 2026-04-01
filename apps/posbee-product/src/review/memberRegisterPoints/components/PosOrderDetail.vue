<template>
    <div>
        <div class="items-count">
            <div class="count" v-if="itemInfos.length">{{ itemInfos.length || 0 }} items</div>
            <div class="item-btn" @click="showItemsModalFun">View items</div>
        </div>
        <div class="items-list">
            <Cell title="Subtotal">
                <template #text>${{ subTotalInfo.subTotal }}</template>
            </Cell>
            <Cell title="Redeem Points" v-if="subTotalInfo.pointDeductPrice">
                <template #text>-${{ subTotalInfo.pointDeductPrice }}</template>
            </Cell>
            <Cell title="Discount" v-if="subTotalInfo.discountPrice">
                <template #text>-${{ subTotalInfo.discountPrice }}</template>
            </Cell>
            <template v-for="(item, index) in taxServiceFeeList" :key="`taxService-${index}`">
                <Cell :title="`${item.serviceFeeName} ${item.feeType == 1 ? '(' + item.feeRatio / 1000 + '%)' : ''}`">
                    <template #text>${{ item.serviceFeePrice }}</template>
                </Cell>
            </template>
            <template v-if="taxList.length">
                <template v-for="(tax, index) in taxList" :key="`tax-${index}`">
                    <Cell :title="`${setTax(tax)}(${tax.taxRate * 100}%)`">
                        <template #text>${{ divide100(tax.taxAmount) }}</template>
                    </Cell>
                </template>
            </template>
            <template v-else>
                <Cell title="Tax">
                    <template #text>${{ subTotalInfo.taxPrice }}</template>
                </Cell>
            </template>
            <template v-for="(item, index) in noTaxServiceFeeList" :key="index">
                <Cell :title="`${item.serviceFeeName} ${item.feeType == 1 ? '(' + item.feeRatio / 1000 + '%)' : ''}`">
                    <template #text>${{ item.serviceFeePrice }}</template>
                </Cell>
            </template>
            <Cell title="G-tip" v-if="subTotalInfo.tipGPrice">
                <template #text>${{ subTotalInfo.tipGPrice }}</template>
            </Cell>
            <Cell v-if="hasCheckout" title="Tip">
                <template #text>${{ subTotalInfo.tipPrice }}</template>
            </Cell>
            <Cell v-if="subTotalInfo.convFee" title="Convenience Fee">
                <template #text>${{ subTotalInfo.convFee }}</template>
            </Cell>
            <Cell v-if="subTotalInfo.packagePrice" title="Packaging Fee">
                <template #text>${{ subTotalInfo.packagePrice }}</template>
            </Cell>
            <Cell v-if="subTotalInfo.deliveryPrice" title="Delivery Fee">
                <template #text>${{ subTotalInfo.deliveryPrice }}</template>
            </Cell>
            <Cell v-if="subTotalInfo.totalCardFee" title="Credit Card Processing Fee">
                <template #text>${{ subTotalInfo.totalCardFee }}</template>
            </Cell>
            <template v-if="isPartyPay">
                <Cell title="Card Price">
                    <template #text>${{ subTotalInfo.cardPrice }}</template>
                </Cell>
                <Cell title="Cash Price">
                    <template #text>${{ subTotalInfo.cashPrice }}</template>
                </Cell>
                <Cell title="Remaining CardPrice">
                    <template #text>${{ subTotalInfo.remainingCardPrice }}</template>
                </Cell>
                <Cell title="Remaining CashPrice">
                    <template #text>${{ subTotalInfo.remainingCashPrice }}</template>
                </Cell>
            </template>
            <div class="dash-line"></div>
            <template>
                <Cell v-if="[2, 10].includes(orderInfo.status)">
                    <template #title>
                        <div class="total-label">Order Amount</div>
                    </template>
                    <template #text>
                        <div class="total-price">${{ subTotalInfo.price }}</div>
                    </template>
                </Cell>
                <Cell v-else>
                    <template #title>
                        <div class="total-label">Total</div>
                    </template>
                    <template #text>
                        <div class="total-price">${{ hasCheckout ? subTotalInfo.actualPrice : subTotalInfo.price }}</div>
                    </template>
                </Cell>
            </template>
        </div>
        <PosItemsModal ref="PosItemsModal" :itemInfos="itemInfos"></PosItemsModal>
    </div>
</template>

<script>
import PosItemsModal from './PosItemsModal.vue';
import Cell from './Cell.vue';
import { divide100 } from '@/utils/calculate';
import { useSettingStore } from '@/store/setting';

export default {
    name: 'PosOrderDetail',
    components: {
        Cell,
        PosItemsModal
    },
    props: {
        posOrderDetail: {
            type: Object,
            default: () => ({})
        },
        orderPoints: {
            type: [String, Number],
            default: 0
        }
    },
    computed: {
        integralSettings() {
            return useSettingStore().integralSettings;
        },
        itemInfos() {
            return this.posOrderDetail?.itemInfos || {};
        },
        subTotalInfo() {
            return this.posOrderDetail?.subTotalInfo || {};
        },
        orderInfo() {
            return this.posOrderDetail?.orderInfo || {};
        },
        taxServiceFeeList() {
            return this.posOrderDetail?.serviceFeeOrderVOList?.filter((fee) => fee.isTax) || [];
        },
        noTaxServiceFeeList() {
            return this.posOrderDetail?.serviceFeeOrderVOList?.filter((fee) => !fee.isTax) || [];
        },
        taxList() {
            return this.posOrderDetail.taxList || [];
        },
        hasCheckout() {
            return this.posOrderDetail?.orderInfo.status === 1;
        },
        isPartyPay() {
            return [-11, -12].includes(this.orderInfo.status) && this.subTotalInfo.posTransactionFeeEnable;
        }
    },
    methods: {
        divide100,
        showItemsModalFun() {
            this.$refs.PosItemsModal.visible = true;
        },
        setTax(tax) {
            return tax.displayName ? tax.displayName : this.$t(tax.nameKey);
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
