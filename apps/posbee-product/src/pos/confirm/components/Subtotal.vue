<template>
    <!-- 小计 -->
    <div class="subtotal">
        <div class="subtotal--item">
            <span class="title">{{ $t('subTotal') }}</span>
            <span class="price">${{ yuanPrice(money.mealAndModifierAmount, 2) }}</span>
        </div>
        <div class="subtotal--item" v-if="money.orderDiscount">
            <span class="title">{{ $t('discountsAmount') }}</span>
            <span class="price">-${{ yuanPrice(money.orderDiscount, 2) }}</span>
        </div>

        <div class="subtotal--item" v-if="money.redeemFee">
            <span class="title">{{ $t('redeemPoints') }}</span>
            <span class="price">-${{ yuanPrice(money.redeemFee, 2) }}</span>
        </div>
        <div class="subtotal--item" v-if="money.validCouponVO">
            <span class="title">{{ $t('couponText') }}</span>
            <span class="price">-${{ yuanPrice(money.validCouponVO.discountPrice, 2) }}</span>
        </div>
        <!-- 服务费（需征税） -->
        <template v-for="item in money.taxServiceFeeList" :key="item.serviceFeeId">
            <div class="subtotal--item">
                <span class="title">
                    {{ item.serviceFeeName }}
                    <span v-show="item.feeType == 1">({{ divideNums(item.feeRatio, 1000) }}%)</span>
                </span>
                <span class="price">${{ numberFilter(item.serviceFeePrice) }}</span>
            </div>
        </template>
        <template v-for="item in money.taxFeeVOList" :key="item.taxId">
            <div class="subtotal--item" v-if="item.taxFee">
                <span class="title">{{ item.displayName ? item.displayName : item.isDiy ? item.taxName : $t(item.nameKey) }}({{ percentageFilter(item.rate) }})</span>
                <span class="price">${{ numberFilter(item.taxFee) }}</span>
            </div>
        </template>
        <!-- 服务费 -->
        <template v-for="item in money.noTaxServiceFeeList" :key="item.serviceFeeId">
            <div class="subtotal--item">
                <span class="title">
                    {{ item.serviceFeeName }}
                    <span v-show="item.feeType == 1">({{ divideNums(item.feeRatio, 1000) }}%)</span>
                </span>
                <span class="price">${{ numberFilter(item.serviceFeePrice) }}</span>
            </div>
        </template>
        <div class="subtotal--item" v-if="orderMode === 2 && money.deliveryFee">
            <span class="title">{{ $t('deliveryFee') }}</span>
            <span class="price">${{ numberFilter(money.deliveryFee) }}</span>
        </div>
        <div class="subtotal--item" v-if="money.packFee && money.packFee">
            <span class="title">
                {{ $t('packagingFee') }}
                <span v-if="money.packFeePercent">({{ money.packFeePercent }}%)</span>
            </span>
            <span class="price">${{ numberFilter(money.packFee) }}</span>
        </div>
        <div class="subtotal--item" v-if="money.tipSettings">
            <span class="title">
                {{ $t('tip') }}
                <span v-if="tipPercent || tipPercent == 0">({{ tipPercent }}%)</span>
            </span>
            <span class="price">${{ numberFilter(money.tip) }}</span>
        </div>
        <div class="subtotal--item" v-if="money.convFee !== null">
            <span class="title">{{ $t('convFee') }}</span>
            <span class="price">${{ numberFilter(money.convFee) }}</span>
        </div>
        <div class="subtotal--item" v-if="money.onlineTransactionFee && money.onlineFeeEnable">
            <div class="title flex">
                {{ $t(money.transactionFeeName) }}
                <zb-tooltip placement="top-start" :content="$t('creditCardFee')">
                    <span style="font-size: 24px">&#9432;</span>
                </zb-tooltip>
            </div>
            <span class="price">${{ numberFilter(money.onlineTransactionFee) }}</span>
        </div>
        <Liner class="liner" />
        <div class="subtotal--total bort">
            <span class="subtotal--total--totalTitle">{{ $t('total') }}</span>
            <span class="subtotal--total--totalPrice">${{ numberFilter(totalPrice) }}</span>
        </div>
    </div>
</template>

<script>
import { numberFilter } from '@/utils/filter.js';
import { divideNums } from '@/utils/calculate';
import Liner from '@/components/Liner/Liner.vue';
import { useMainStore } from '@/store'
export default {
    components: {
        Liner
    },
    props: {
        totalPrice: {
            type: Number,
            default: 0
        },
        orderInfo: {
            type: Object,
            default: () => {}
        },
        tipPercent: {
            type: [String, Number],
            default: ''
        },
        money: {
            type: Object,
            default: () => {
                return {};
            }
        },
        hasCunpon: {
            type: Boolean,
            default: false
        }
    },
    computed: {
        orderMode() { return useMainStore().orderMode }
    },
    methods: {
        divideNums,
        numberFilter,
        percentageFilter(decimal) {
            return parseFloat((decimal * 100).toFixed(3)) + '%';
        }
    }
};
</script>

<style lang="scss" scoped>
.subtotal {
    padding: 15px 10px;
    background-color: #ffffff;
    border-radius: 15px;
    margin-top: 10px;
    font-weight: 400;
    &--item {
        margin-bottom: 15px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        box-sizing: border-box;

        .title {
            color: #666666;
            font-size: 16px;
            line-height: 19.5px;
        }

        .price {
            font-size: 16px;
            color: #000000;
            line-height: 19.5px;
        }
    }

    &--total {
        display: flex;
        justify-content: space-between;

        &--totalTitle {
            font-size: 16px;
            font-weight: 500;
            color: #333333;
            line-height: 19.6px;
        }

        &--totalPrice {
            font-size: 18px;
            font-weight: 500;
            color: #000000;
        }
    }
}

.bort {
    padding-top: 16px;
}

.flex {
    display: flex;
    align-items: center;
}
</style>
