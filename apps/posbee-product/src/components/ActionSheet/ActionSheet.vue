<template>
    <div class="popup-wrapper" v-show="visible" style="position:fixed;top:0;left:0;right:0;bottom:0;z-index:999;display:flex;align-items:flex-end;justify-content:center;background:rgba(0,0,0,0.5);" @click.self="closeFun">
        <div class="popup-content" style="background:#fff;width:100%;max-width:750px;border-radius:16px 16px 0 0;">
        <div class="wrapper" @click.stop>
            <div class="scroll-view-y" style="overflow-y: auto;">
                <div class="wrapper--scrollWrp">
                    <div class="item" role="button" v-for="item in optionList" :key="item.id" @click="clickItem(item)">
                        {{ item.title }}
                    </div>
                </div>
            </div>
            <div class="wrapper-cancel" role="button" @click="closeFun">
                {{ $t('cancel') }}
            </div>
        </div>
    </div>
        </div>
</template>

<script>
export default {
    name: 'ActionSheet',
    data() {
        return {
            visible: false
        };
    },
    props: {
        optionList: {
            type: Array,
            default: () => []
        }
    },
    methods: {
        closeFun() {
            this.visible = false;
        },
        clickItem(item) {
            this.$emit('clickItem', item);
            this.closeFun();
        }
    }
};
</script>

<style lang="scss" scoped>
.wrapper {
    width: 100%;
    background-color: #e6e6e6;

    &--scrollWrp {
        width: 100%;
        max-height: 50vh;

        .item {
            width: inherit;
            height: 56px;
            @include flex;
            font-size: 14px;
            font-weight: 400;
            color: #333333;
            border-bottom: 1px solid #e6e6e6;
            background-color: #ffffff;
        }
    }

    &-cancel {
        width: 100%;
        height: 56px;
        margin-top: 5px;
        background-color: #ffffff;
        @include flex;
    }
}
:deep(.u-transition) {
    /* 其他样式 */
    width: 100%;
    align-items: center;
}

:deep(.u-popup__content) {
    width: 100%;
    max-width: 750px;
}
</style>
