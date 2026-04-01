<template>
    <div class="footer" role="footer">
        <div class="footer--container">
            <div class="footer--priceWrp">
                <img class="closed" src="@/assets/images/cart/delete.png" alt="close icon" @click="clickClear" />
            </div>
            <a href="javascript:void(0);" role="button" class="footer--btnWrp" :class="{ disabled: isSatisfy }" @click="clickSettle">
                <div class="orderConfirm">
                    <span>{{ $t('orderConfirmation') }}</span>
                    <span class="mr-14">·</span>
                    <span class="total">${{ numberFilter(totalPrice, '00') }}</span>
                </div>
                <div class="minOrder" v-if="orderMode == 2">
                    <div v-if="!isSatisfy">
                        {{ $t('minOrderAmount') }}:
                        <span class="count">${{ deliverySetting ? (deliverySetting.minOrderAmount / 100).toFixed(2) : 0 }}</span>
                    </div>
                    <div v-else>{{ minimumStr }}</div>
                </div>
            </a>
        </div>
    </div>
</template>

<script>
import { useMainStore } from '@/store';
import { numberFilter } from '@/utils/filter.js';

export default {
    props: {
        totalPrice: { type: Number, default: 0 },
        orderMode: { type: Number },
        bottom: { type: [Number, String] }
    },
    computed: {
        deliverySetting() { return useMainStore().deliverySetting; },
        isSatisfy() {
            if (this.orderMode !== 2) return false;
            return this.deliverySetting?.minOrderAmount > this.totalPrice;
        },
        minimumStr() {
            return this.$t('aboutOrderAmount', { x: ((this.deliverySetting?.minOrderAmount - this.totalPrice) / 100).toFixed(2) });
        }
    },
    methods: {
        numberFilter(val, fmt) { return typeof numberFilter === 'function' ? numberFilter(val, fmt) : val; },
        clickSettle() { if (!this.isSatisfy) this.$emit('submit'); },
        clickClear() { this.$emit('clear'); }
    }
};
</script>

<style lang="scss" scoped>
.footer {
    background-color: #ffffff; max-width: 750px; width: 100%; height: 91px;
    position: fixed; padding: 10px; left: 50%; transform: translateX(-50%);
    z-index: 99; box-sizing: border-box; bottom: 0; border-top: 1px solid #dddde0;
    &--container { width: 100%; display: flex; justify-content: space-between; }
    &--priceWrp {
        flex: 1; height: inherit; padding-left: 5px; display: flex; align-items: center; box-sizing: border-box;
        .closed { width: 50px; height: 50px; cursor: pointer; }
    }
    &--btnWrp {
        height: 52px; width: 285px; margin: 0; text-align: center; display: flex; flex-direction: column;
        align-items: center; justify-content: center; color: #ffffff; background-color: #7469f4;
        border-radius: 28px; box-sizing: border-box; cursor: pointer;
        .orderConfirm { font-size: 18px; display: flex; align-items: center; font-weight: 600; line-height: 25px; }
        .minOrder { font-size: 12px; .count { margin-left: 10px; } }
    }
}
.mr-14 { margin: 0 7px; }
.disabled { background-color: #8c8c8c !important; }
</style>
