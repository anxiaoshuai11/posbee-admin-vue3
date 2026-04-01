<template>
    <div class="footer" role="footer">
        <div class="footer--container">
            <div class="totalView">
                <span class="total">${{ numberFilter(totalPrice, '00') }}</span>
            </div>
            <a href="javascript:void(0);" role="button" class="footer--btnWrp" :class="{ disabled: !isDisabled }" @click="clickSettle">
                <div class="orderConfirm">
                    {{ $t('placeOrder') }}
                </div>
            </a>
        </div>
    </div>
</template>

<script>
import { numberFilter } from '@/utils/filter.js';
import { useMainStore } from '@/store';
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
        },
        isDisabled: {
            type: Boolean,
            default: false
        }
    },
    data() {
        return {
            btnDisabled: false,
            tabBarHeight: 0
        };
    },
    methods: {
        numberFilter,
        clickSettle() {
            this.$emit('submit');
        },
        clickClear() {
            this.$emit('clear');
        }
    },
    computed: {
        deliverySetting() { return useMainStore().deliverySetting; },
        dynamic() {
            return {
                bottom: `${this.bottom || 66}px`
            };
        },
        minimumStr() {
            return this.$t('aboutOrderAmount', { x: ((this.deliverySetting?.minOrderAmount - this.totalPrice) / 100).toFixed(2) });
        }
    },
    mounted() {
        this.tabBarHeight = window.innerHeight - document.documentElement.clientHeight + 20;
    }
};
</script>

<style lang="scss" scoped>
.footer {
    background-color: #ffffff;
    max-width: 750px;
    width: 100%;
    height: 91px;
    position: fixed;
    padding: 16px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 99;
    box-sizing: border-box;
    bottom: 0;
    border-top: 1px solid #dddde0;
    &--container {
        width: 100%;
        display: flex;
        justify-content: space-between;
        align-items: center;
        .totalView {
            font-size: 21px;
            font-weight: 500;
            color: #7469f4;
            line-height: 29px;
            margin-left: 7.5px;
        }
    }

    &--priceWrp {
        flex: 1;
        height: inherit;
        padding-left: 26.5px;
        display: flex;
        align-items: center;
        box-sizing: border-box;
        .closed {
            width: 50px;
            height: 50px;
        }
        &-price {
            color: #ffffff;
            font-size: 18px;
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

    &--btnWrp {
        height: 50px;
        width: 195px;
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
        cursor: pointer;

        .orderConfirm {
            font-size: 18px;
            font-weight: 500;
            line-height: 25px;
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

.disabled {
    background-color: #8c8c8c !important;
}
</style>
