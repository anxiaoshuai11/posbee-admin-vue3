<template>
    <div class="footer" role="footer">
        <div class="footer--container">
            <div class="footer--priceWrp">
                <!-- <div class="footer--priceWrp-subtotal">{{ numberFilter($t('total') }}</div>
                <div class="footer--priceWrp-price">${{ totalPrice, "00") }}</div> -->
                <img class="closed" src="@/assets/images/cart/delete.png" alt="close icon" @click="clickClear" />
            </div>
            <!-- <div class="footer--btnWrp btnDisabled" v-if="isSatisfy">{{ numberFilter($t('minOrderAmount') }}: ${{ deliverySetting.minOrderAmount, "00") }}</div> -->
            <div class="footer--btnWrp" :class="{ disabled: isSatisfy }" @click="clickSettle">
                <div class="orderConfirm">
                    <span>{{ $t('orderConfirmation') }}</span>
                    <span class="mr-14">·</span>
                    <span class="total">${{ numberFilter(totalPrice, "00") }}</span>
                </div>
                <div class="minOrder" v-if="this.orderMode == 2">
                    <div v-if="!isSatisfy">
                        {{ $t('minOrderAmount') }}:
                        <span class="count">${{ deliverySetting ? (deliverySetting.minOrderAmount / 100).toFixed(2) : '0.00' }}</span>
                    </div>
                    <div v-else>
                        {{ this.minimumStr }}
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import { useMainStore } from '@/store'

export default {
    props: {
        totalPrice: {
            type: Number,
            default: 0
        },
        orderMode: {
            type: Number
        },
        bottom: {
            type: [Number, String]
        }
    },
    data() {
        return {
            btnDisabled: false,
            tabBarHeight: 0
        };
    },
    methods: {
        clickSettle() {
            if (this.isSatisfy) {
                return;
            }
            this.$emit('submit');
        },
        clickClear() {
            this.$emit('clear');
        }
    },
    computed: {
        deliverySetting() { return useMainStore().deliverySetting },
        isSatisfy() {
            if (this.orderMode !== 2) {
                return false;
            }
            return this.deliverySetting?.minOrderAmount > this.totalPrice;
        },
        dynamic() {
            return {
                bottom: `${this.bottom || 132}rpx`
            };
        },
        minimumStr() {
            return this.$t('aboutOrderAmount', { x: ((this.deliverySetting?.minOrderAmount - this.totalPrice) / 100).toFixed(2) });
        }
    },
    mounted() {
        const safeAreaBottom = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--sab') || '0', 10);
        this.tabBarHeight = safeAreaBottom + 20;
    }
};
</script>

<style lang="scss" scoped>
.footer {
    // width: 343px;
    background-color: #ffffff;
    max-width: 750px;
    width: 100%;
    height: 104px;
    position: fixed;
    padding: 0 16px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 99;
    box-sizing: border-box;
    bottom: 0;
    padding: 10px;
    border-top: 1px solid #dddde0;
    &--container {
        width: 100%;
        display: flex;
        justify-content: space-between;
    }

    &--priceWrp {
        flex: 1;
        height: inherit;
        padding-left: 5px;
        display: flex;
        align-items: center;
        box-sizing: border-box;
        .closed {
            width: 57px;
            height: 57px;
        }
        &-price {
            color: #ffffff;
            font-size: 20px;
            font-weight: bold;
            line-height: 22px;
        }

        &-subtotal {
            margin-right: 5px;
            font-size: 13px;
            font-weight: bold;
            color: rgba(255, 255, 255, 0.6);
        }
    }

    // 结算
    &--btnWrp {
        height: 59px;
        width: 326px;
        margin: 0;

        text-align: center;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        color: #ffffff;
        background-color: #7469f4;
        border-radius: 28px;
        box-sizing: border-box;

        .orderConfirm {
            font-size: 20px;
            display: flex;
            align-items: center;
            font-weight: 600;
            line-height: 25.2px;
        }
        .minOrder {
            font-size: 12px;
            .count {
                margin-left: 10px;
            }
        }
    }

    .btnDisabled {
        background-color: #ff9f9e;
        font-size: 13px;
        @include inter;
        border: none;
    }
}

.mr-14 {
    margin: 0 7px;
}
.disabled {
    background-color: #8c8c8c !important;
}
</style>
