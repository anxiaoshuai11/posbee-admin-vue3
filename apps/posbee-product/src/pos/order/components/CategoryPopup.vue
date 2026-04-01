<template>
    <u-popup :show="visible" mode="bottom" @close="closeFun" closeOnClickOverlay>
        <div class="wrapper" @click.stop>
            <div class="wrapper-scroll">
                <div class="wrapper--scrollWrp">
                    <div class="item" v-for="(item, index) in orderList" :key="item.id" role="button" @click="clickItem(item, index)">
                        {{ item.title }}
                    </div>
                </div>
            </div>
            <div class="wrapper-cancel" @click="closeFun">{{ $t('cancel') }}</div>
        </div>
    </u-popup>
</template>

<script>
export default {
    data() {
        return {
            visible: true
        };
    },
    props: {
        orderList: {
            type: Array,
            default: () => []
        }
    },
    methods: {
        closeFun() {
            this.visible = false;
        },
        clickItem(item, index) {
            this.$emit('clickItem', { ...item, index });
        }
    }
};
</script>

<style lang="scss" scoped>
.wrapper {
    width: 100%;
    background-color: #e6e6e6;

    .wrapper-scroll {
        max-height: 50vh;
        overflow-y: auto;
        overflow-x: hidden;
        -webkit-overflow-scrolling: touch;
    }

    &--scrollWrp {
        width: 100%;

        .item {
            width: inherit;
            height: 56px;
            @include flex;
            font-size: 14px;
            font-weight: 400;
            color: #333333;
            border-bottom: 0.5px solid #e6e6e6;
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
</style>
