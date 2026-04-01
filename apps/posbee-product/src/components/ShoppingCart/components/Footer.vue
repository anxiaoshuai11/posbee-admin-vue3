<template>
    <div class="footer" :style="footerStyle">
        <div class="footer--priceWrp">
            <div class="footer--priceWrp-price">${{ numberFilter(totalCartMoney, '00') }}</div>
            <div class="footer--priceWrp-subtotal">{{ $t('subTotal') }}</div>
        </div>
        <button class="footer--btnWrp btnDisabled" v-if="isSatisfy">起送价: ${{ numberFilter(deliverySetting.minOrderAmount, '00') }}</button>
        <button class="footer--btnWrp" v-else @click="clickSettle">{{ $t('proceedToCheckout') }}</button>
    </div>
</template>

<script>
import { useMainStore } from '@/store';

export default {
    props: {
        //是否有tabBar
        tarBar: {
            type: Boolean,
            default: true
        },
        orderMode: {
            type: Number
        }
    },
    data() {
        return {
            btnDisabled: false
        };
    },
    methods: {
        numberFilter(...args) {
            return this.$numberFilter(...args);
        },
        clickSettle() {
            this.$emit('clickSettle');
        }
    },
    computed: {
        totalCartMoney() { return useMainStore().totalCartMoney; },
        deliverySetting() { return useMainStore().deliverySetting; },
        footerStyle() {
            return this.tarBar ? 'bottom: 72px;' : 'bottom: 55px;';
        },
        isSatisfy() {
            if (this.orderMode !== 2) {
                return false;
            }
            return this.deliverySetting?.minOrderAmount > this.totalCartMoney;
        }
    }
};
</script>

<style lang="scss" scoped>
.footer {
    width: 91.46%;
    height: 56px;
    background-color: #261010;
    position: fixed;
    bottom: 72px;
    left: 0;
    margin: 0 4.26%;
    border-radius: 28px;
    display: flex;
    z-index: 99;

    &--priceWrp {
        width: 59.18%;
        height: inherit;
        padding-left: 27px;
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
        justify-content: center;

        &-price {
            color: #ffffff;
            font-size: 18px;
            font-weight: bold;
            line-height: 22px;
        }

        &-subtotal {
            font-size: 13px;
            font-weight: bold;
            color: rgba(255, 255, 255, 0.6);
        }
    }

    // 结算
    &--btnWrp {
        width: 40.82%;
        height: inherit;
        background-color: #ff3a3a;
        border-radius: 28px;
        border: none;
        color: #ffffff;
        font-weight: bold;
        font-size: 18px;
    }

    .btnDisabled {
        background-color: #ff9f9e;
        font-size: 13px;
        @include inter;
        border: none;
    }
}
</style>
