<template>
    <div class="footer" v-if="cartTotal > 0">
        <div class="footer--shopWrp" @click="goCart">
            <div class="footer--shopWrp--count">
                <div class="footer--shopWrp--count--item">
                    <img class="icon_shop" src="@/assets/images/common/shop.png" alt="shop icon" />
                    <div class="badge" v-if="cartTotal">
                        {{ cartTotal }}
                    </div>
                </div>
            </div>
            <div class="footer--shopWrp--priceWrp">
                <div class="text">{{ $t('viewCart') }}</div>
                <div class="mg-14">·</div>
                <div class="price">${{ numberFilter(totalCartMoney, '00') }}</div>
            </div>
        </div>
    </div>
</template>

<script>
import { useMainStore } from '@/store';

export default {
    data() {
        return {
            offset: [1, -2]
        };
    },
    computed: {
        mainStore() {
            return useMainStore();
        },
        cartTotal() {
            return this.mainStore.cartTotal;
        },
        usableCart() {
            return this.mainStore.usableCart;
        },
        totalCartMoney() {
            return this.mainStore.totalCartMoney;
        }
    },
    methods: {
        goCart() {
            this.$emit('goCart');
        },
        numberFilter(value, format) {
            if (value == null) return format === '00' ? '0.00' : '0';
            return Number(value).toFixed(2);
        }
    }
};
</script>

<style lang="scss" scoped>
.footer {
    max-width: 750px;
    width: 100%;
    padding: 0 16px;
    position: fixed;
    bottom: 0;
    left: 50%;
    transform: translateX(-50%);
    box-sizing: border-box;
    z-index: 99;
    height: 91px;
    border-top: 1px solid #dddde0;
    background-color: #ffffff;
    &--shopWrp {
        width: 100%;
        padding: 0 23px;
        height: 52px;
        display: flex;
        align-items: center;
        background-color: #7469f4;
        border-radius: 28px;
        box-sizing: border-box;
        box-shadow: 0px 15px 20px 0px rgba(65, 13, 13, 0.15);
        margin-top: 10px;
        cursor: pointer;
        &--count {
            display: flex;
            align-items: center;
            &--item {
                position: relative;
                .icon_shop {
                    width: 30px;
                    height: 30px;
                }
            }
        }
        &--priceWrp {
            display: flex;
            justify-content: center;
            align-items: center;
            position: relative;
            color: #ffffff;
            font-weight: 600;
            line-height: 25px;
            font-size: 18px;
            flex: 1;
        }
    }
}

.mg-14 {
    margin: 0 7px;
}

.badge {
    position: absolute;
    right: -5px;
    top: -5px;
    width: 19px;
    height: 16px;
    border-radius: 25px;
    background-color: #f55a56;
    display: flex;
    justify-content: center;
    align-items: center;
    color: #ffffff;
    font-weight: 500;
    font-size: 12px;
    line-height: 17px;
    border: 1px solid #ffffff;
}
</style>
