<template>
    <div v-if="show" class="overlay">
        <div class="container">
            <div class="box">
                <div class="box--healerWrp">
                    <div class="box--healerWrp-title">{{ $t('verify') }}</div>
                    <img class="close" src="@/assets/images/common/icon_modal_close.png" @click.stop="closeModal" alt="close icon" />
                </div>
                <div class="box--content">{{ $t('sendCodeFor') }}+1{{ phoneFormat(this.values) }}</div>
                <div class="box--input">
                    <div class="input-wrapper">
                        <input v-model="code" class="code-input" />
                        <div class="resend" :class="{ disabled: isSending }" @click="clickVerCode">
                            <span>{{ $t('resend') }}</span>
                            <span v-if="isSending">({{ countdown }})</span>
                        </div>
                    </div>
                </div>
                <div class="box--section">
                    <a href="javascript:void(0);" aria-label="login" role="button" class="buton buton--confirm" @click="comfirm">
                        {{ $t('submit') }}
                    </a>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import { useMainStore } from '@/store';
import { get_mobile_code, commonCheckoutVer } from '@/api/modules/common.js';
import { showLoadingToast, closeToast } from 'vant';
import { phoneFormat } from '@/utils/index.js';
export default {
    props: {
        values: {
            type: String,
            default: ''
        }
    },
    data() {
        return {
            show: false,
            touristOrderEnable: 0,
            isSending: false,
            code: '',
            countdown: 60,
            countdownTimer: null
        };
    },
    watch: {
        show(newVal) {
            if (!newVal) {
                this.clearCountdown();
                return;
            }
            this.clickVerCode();
        }
    },
    computed: {
        merchantInfo() { return useMainStore().merchantInfo; }
    },
    beforeUnmount() {
        this.clearCountdown();
    },
    methods: {
        startCountdown() {
            this.countdown = 60;
            this.isSending = true;
            this.countdownTimer = setInterval(() => {
                this.countdown--;
                if (this.countdown <= 0) {
                    this.clearCountdown();
                }
            }, 1000);
        },
        clearCountdown() {
            if (this.countdownTimer) {
                clearInterval(this.countdownTimer);
                this.countdownTimer = null;
            }
            this.isSending = false;
        },
        closeModal() {
            this.$emit('close');
            this.show = false;
        },
        comfirm() {
            this.verifyCode();
        },
        cancel() {
            this.$emit('cancel');
            this.show = false;
        },
        async clickVerCode() {
            if (!this.isSending) {
                showLoadingToast({ message: this.$t('loading'), forbidClick: true, duration: 0 });
                try {
                    const res = await get_mobile_code(this.values);
                    if (res.code == 200) {
                        closeToast();
                        this.startCountdown();
                        this.$toast(this.$t('codeSent'));
                    }
                    if (res.code == 500) {
                        closeToast();
                        this.$toast(res.msg);
                    }
                } catch (e) {
                    console.log('error');
                }
            }
        },
        async verifyCode() {
            showLoadingToast({ message: this.$t('loading'), forbidClick: true, duration: 0 });
            try {
                const res = await commonCheckoutVer({
                    mobile: this.values,
                    verifyCode: this.code
                });
                if (res.code == 200) {
                    this.$emit('confirm');
                    this.show = false;
                }
                closeToast();
            } catch (e) {
                closeToast();
            }
        },
        phoneFormat
    }
};
</script>

<style lang="scss" scoped>
.overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: rgba(0, 0, 0, 0.5);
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
            cursor: pointer;
        }
    }

    &--content {
        display: flex;
        margin-left: 15px;
        font-size: 12px;
        font-weight: 400;
        color: #666666;
        margin-top: 15px;
    }

    &--input {
        margin-top: 15px;
        padding: 0 15px;
        font-size: 14px;

        .input-wrapper {
            display: flex;
            align-items: center;
            border: 1px solid #dadbde;
            border-radius: 10px;
            height: 50px;
            padding: 0 15px;
        }

        .code-input {
            flex: 1;
            border: none;
            outline: none;
            font-size: 14px;
        }

        .resend {
            margin-right: 15px;
            color: #7469f4;
            white-space: nowrap;
            cursor: pointer;
        }
    }

    &--section {
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        margin-top: 15px;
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
    margin-top: 15px;
    cursor: pointer;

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

.disabled {
    color: #b9b9b9 !important;
    cursor: not-allowed;
}
</style>
