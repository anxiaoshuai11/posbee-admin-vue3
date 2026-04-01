<template>
    <div v-if="show" class="u-overlay" @click.self="overlay">
        <div class="warp" role="dialog">
            <div class="top">
                <div class="title">
                    {{ $t('notification') }}
                </div>
                <div class="icon" @click="close">
                    <img class="image" src="@/assets/images/common/icon_modal_close.png" alt="close icon" />
                </div>
            </div>
            <div class="content">
                {{ $t('resting') }}
            </div>
            <div class="rect" role="button" @click="close">{{ $t('confirm') }}</div>
        </div>
    </div>
</template>

<script>import { useMerchaStore } from '@/store/mercha'

export default {
    props: {
        show: {
            type: Boolean,
            default: false
        },
        // 是否开启遮罩层点击
        maskClickAble: {
            type: Boolean,
            default: false
        }
    },
    data() {
        return {};
    },
    async mounted() {},
    methods: {
        setAppointmentTime(...args) { return useMerchaStore().setAppointmentTime(...args) },
        // 点击遮罩层触发
        overlay() {
            if (this.maskClickAble) {
                // this.$emit('update:show', false)
                this.noticeFather(false);
            }
        },
        // 点击关闭图标触发
        close() {
            // this.$emit('update:show', false)
            this.noticeFather(false);
            this.$emit('close');
        },
        // 传递数据给父组件，进行双向绑定
        noticeFather(show) {
            this.$emit('update:show', show);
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

.warp {
    width: 343px;
    min-height: 213.5px;
    padding: 0 16px 32px;
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    background-color: #fff;
    border-radius: 8px;
    box-sizing: border-box;
}

.top {
    width: 343px;
    min-height: 54px;
    margin-bottom: 32px;
    padding: 0 16px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1px solid #e6e6e6;
    box-sizing: border-box;

    .title {
        font-size: 18px;
        font-weight: 600;
        color: #333;
    }

    .icon {
        width: 24px;
        height: 24px;

        .image {
            width: 100%;
            height: 100%;
        }
    }
}

.content {
    flex: 1;
    margin-bottom: 32px;
    display: flex;
    justify-content: center;
    flex-direction: column;
    font-size: 16px;
    color: #333;

    .text {
        font-size: 14px;
        color: #999;
    }
}

.rect {
    width: 100px;
    padding: 10px 12px;
    text-align: center;
    font-size: 15px;
    font-weight: 600;
    color: #fff;
    background-color: #7469f4;
    border-radius: 21px;
}
</style>
