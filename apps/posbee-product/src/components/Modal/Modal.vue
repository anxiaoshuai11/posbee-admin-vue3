<template>
    <div class="overlay" v-show="visible" style="position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.5);z-index:999;">
        <div class="modalWrp" role="dialog">
            <div class="content" :style="{ width: width }">
                <div class="content--healerWrp" :class="[mode ? 'borderbottom' : '']">
                    <div class="content--healerWrp-title" :class="titleClass">{{ title }}</div>
                    <div @click.stop="closeModal" class="close">
                        <img class="close_icon" src="../../assets/images/common/icon_modal_close2.png" alt="close icon" />
                    </div>
                </div>
                <div class="content--slotWrp" :style="{ padding: contentPadding }" v-if="visible">
                    <slot name="content"></slot>
                </div>
                <div class="content--btnWrp" @click.stop v-if="showBtn">
                    <slot name="footer">
                        <button v-if="showCancel" class="base cancelBtn" @click="cancelBtn.callback()">
                            <span class="text">{{ cancelBtn.text }}</span>
                        </button>
                        <button class="base loginBtn" @click="confirmBtn.callback()">
                            <span class="text">{{ confirmBtn.text }}</span>
                        </button>
                    </slot>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import { i18n } from '@/locale/index.js'
export default {
    props: {
        title: {
            type: String,
            default: ''
        },
        titleClass: {
            type: Array,
            default: () => []
        },
        showBtn: {
            type: Boolean,
            default: true
        },
        cancelBtn: {
            type: Object,
            default: () => ({
                text: i18n.global.t('cancel'),
                callback: () => {}
            })
        },
        confirmBtn: {
            type: Object,
            default: () => ({
                text: i18n.global.t('confirm'),
                callback: () => {}
            })
        },
        /** Vue 3 v-model */
        modelValue: {
            type: Boolean,
            default: undefined
        },
        /** 兼容旧写法 :value */
        value: {
            type: Boolean,
            default: undefined
        },
        mode: {
            type: Boolean,
            default: true
        },
        showCancel: {
            type: Boolean,
            default: true
        },
        contentPadding: {
            type: String,
            default: '0'
        },
        width: {
            type: String,
            default: '366px'
        }
    },
    data() {
        return {
            visible: false
        };
    },
    computed: {
        bindingValue() {
            if (this.modelValue !== undefined) return this.modelValue;
            if (this.value !== undefined) return this.value;
            return false;
        }
    },
    watch: {
        bindingValue: {
            handler(newVal, oldVal) {
                if (newVal === oldVal) return;
                this.visible = !!newVal;
            },
            immediate: true
        }
    },
    methods: {
        closeModal() {
            this.visible = false;
            this.$emit('update:modelValue', false);
            this.$emit('input', false);
            this.$emit('close');
        }
    }
};
</script>

<style lang="scss" scoped>
.modalWrp {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100%;
}
.borderbottom {
    border-bottom: 1px solid #e6e6e6;
}
.content {
    background-color: #ffffff;
    border-radius: 12px;
    overflow: hidden;

    &--healerWrp {
        width: inherit;
        height: 54px;
        display: flex;
        align-items: center;
        padding: 0 15px;
        box-sizing: border-box;
        position: relative;

        &-title {
            font-size: 18px;
            font-weight: bold;
            line-height: 22px;
            color: #333333;
        }

        .close {
            width: 24px;
            height: 24px;
            position: absolute;
            top: 50%;
            right: 16px;
            transform: translateY(-50%);
        }
        .close_icon {
            width: 24px;
            height: 24px;
        }
    }

    &--slotWrp {
        width: inherit;
        min-height: 125px;
        box-sizing: border-box;
    }

    &--btnWrp {
        width: inherit;
        height: 70px;
        display: flex;
        justify-content: center;

        .base {
            min-width: 112px;
            width: fit-content;
            padding: 0 20px;
            height: 45px;
            display: flex;
            align-items: center;
            justify-content: center;
            font: var(--normal-font);
            font-size: 16px;
            line-height: 21px;
            border-radius: 19px;
            white-space: nowrap;
            cursor: pointer;
            box-sizing: border-box;

            &:focus-visible {
                outline: 2px solid #7469f4;
                outline-offset: 2px;
            }
        }

        .cancelBtn {
            border: 1px solid #cccccc;
            margin: 0;
            .text {
                color: #333333;
                font-weight: bold;
            }
        }

        .loginBtn {
            margin: 0 0 0 16px;
            background-color: #7469f4;
            .text {
                color: #ffffff;
                font-weight: 500;
            }
        }
    }
}
</style>
