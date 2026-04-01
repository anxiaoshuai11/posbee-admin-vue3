<template>
    <div class="overlay" v-show="visible" style="position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.5);z-index:999;">
        <div class="modalWrp">
            <div class="content">
                <div class="content--healerWrp">
                    <div class="content--healerWrp-title">{{ title }}</div>
                    <img class="close" src="../../assets/images/common/icon_modal_close.png" @click.stop="closeModal" alt="close icon" />
                </div>
                <div class="content--slotWrp">
                    <slot></slot>
                </div>
                <div class="content--btnWrp" @click.stop v-if="showBtn">
                    <button class="base loginBtn" @click="callback">{{ confirmBtnText }}</button>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import { i18n } from '@/locale/index.js'

export default {
    name: 'ToolTipModal',
    props: {
        title: {
            type: String,
            default: () => i18n.global.t('notification')
        },
        //是否显示底部按钮
        showBtn: {
            type: Boolean,
            default: true
        },
        // 确认按钮文字
        confirmBtnText: {
            type: String,
            default: () => i18n.global.t('confirm')
        },
        value: {
            type: Boolean,
            default: false
        }
    },
    data() {
        return {
            visible: false
        };
    },
    watch: {
        value: {
            handler(newVal, oldVal) {
                if (String(newVal) === String(oldVal)) {
                    return;
                }
                this.visible = newVal;
            },
            immediate: true
        }
    },
    methods: {
        closeModal() {
            this.visible = false;
            this.$emit('input', this.visible);
        },
        callback() {
            this.visible = false;
            this.$emit('confirm');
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

.content {
    width: 343px;
    background-color: #ffffff;
    border-radius: 8px;
    overflow: hidden;

    &--healerWrp {
        width: inherit;
        height: 54px;
        border: 1px solid #e6e6e6;
        display: flex;
        align-items: center;
        padding: 0 16px;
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
    }

    &--slotWrp {
        width: 100%;
        min-height: 125px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #333333;
        font-size: 14px;
        font-weight: 400;
        text-align: center;
        flex-wrap: wrap;
        padding: 0 15px;
        box-sizing: border-box;
        line-height: 25px;
    }

    &--btnWrp {
        width: inherit;
        height: 70px;
        display: flex;
        justify-content: center;

        .base {
            min-width: 100px;
            width: fit-content;
            padding: 0 20px;
            height: 41px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 15px;
            line-height: 21px;
            border-radius: 19px;
            white-space: nowrap;
        }

        .loginBtn {
            background-color: #7469f4;
            color: #ffffff;
            font-weight: 500;
        }
    }
}
</style>
