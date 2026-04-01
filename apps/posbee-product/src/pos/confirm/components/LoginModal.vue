<template>
    <div v-if="show" class="u-overlay">
        <div class="container">
            <div class="box">
                <div class="box--healerWrp">
                    <div class="box--healerWrp-title">{{ $t('pleaseLogin') }}</div>
                    <img class="close" src="@/assets/images/common/icon_modal_close.png" @click.stop="closeModal" alt="close icon" />
                </div>
                <div class="box--content">
                    {{ $t('selectPurchaseMethod') }}
                </div>
                <div class="box--section">
                    <a href="javascript:void(0);" aria-label="login" role="button" class="buton buton--confirm" @click="comfirm">
                        {{ $t('loginAccount') }}
                    </a>
                    <a href="javascript:void(0);" class="buton buton--close" role="button" @click="cancel" v-if="touristOrderEnable === 1">
                        {{ $t('guestPurchase') }}
                    </a>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import { get_order_setting } from '@/api/modules/order.js';
import { closeToast } from 'vant';
import { useMainStore } from '@/store'
export default {
    data() {
        return {
            show: false,
            touristOrderEnable: 0
        };
    },
    watch: {
        show(newVal) {
            if (!newVal) {
                return;
            }
            get_order_setting({ merchantId: this.merchantInfo.merchantId })
                .then(({ data }) => {
                    this.touristOrderEnable = data.onlineOrderBaseSettingVO.touristOrderEnable;
                })
                .finally(() => {
                    closeToast();
                });
        }
    },
    computed: {
        merchantInfo() { return useMainStore().merchantInfo }
    },
    methods: {
        closeModal() {
            this.$emit('close');
            this.show = false;
        },
        comfirm() {
            this.$emit('comfirm');
            this.show = false;
        },
        cancel() {
            this.$emit('cancel');
            this.show = false;
        }
    }
};
</script>

<style lang="scss" scoped>
.u-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: rgba(0, 0, 0, 0.6);
    z-index: 999;
}

.container {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100%;
}

.box {
    width: 343px;
    min-height: 250px;
    height: fit-content;
    border-radius: 8px;
    background-color: #ffffff;

    &--healerWrp {
        height: 54px;
        padding: 0 16px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        border-bottom: 0.5px solid #e6e6e6;
        border-radius: 8px 8px 0 0;

        &-title {
            font-size: 18px;
            font-weight: bold;
            line-height: 22px;
            color: #333333;
        }

        .close {
            width: 24px;
            height: 24px;
        }
    }

    &--content {
        min-height: 98px;
        display: flex;
        align-items: center;
        justify-content: center;
        text-align: center;
        font-size: 14px;
        font-weight: 400;
        color: #333;
        padding: 0 21px;
    }

    &--section {
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
    }
}

.buton {
    width: 196px;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 10px 16px;
    border-radius: 19px;
    box-sizing: border-box;
    font-size: 15px;
    font-weight: 600;
    font-family: PingFang SC;
    text-align: center;
    color: #fff;

    &--confirm {
        background-color: #7469f4;

        margin-bottom: 16px;
    }

    &--close {
        border: 1px solid #ccc;
        color: #333;
        margin-bottom: 30px;
    }
}
</style>
