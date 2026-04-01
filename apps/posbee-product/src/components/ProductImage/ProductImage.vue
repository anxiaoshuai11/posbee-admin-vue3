<template>
    <div class="imageWrp" :style="`width: ${width};height: ${height};`" @click="onClick">
        <img class="image" :src="src" alt="product picture" />
        <div class="imageWrp--maskWrp" v-if="!src">
            <div class="text">{{ unavailableText }}</div>
        </div>
    </div>
</template>

<script>
export default {
    props: {
        width: {
            type: String,
            default: '60px'
        },
        height: {
            type: String,
            default: '60px'
        },
        //商品状�
        unavailableText: {
            type: String,
            default: ''
        },
        src: {
            type: String,
            default: ''
        }
    },
    methods: {
        onClick() {
            this.$emit('click');
        }
    }
};
</script>

<style lang="scss" scoped>
.imageWrp {
    width: 60px;
    height: 60px;
    background-color: #bfa;
    position: relative;

    .image {
        width: inherit;
        height: inherit;
    }

    &--maskWrp {
        width: inherit;
        height: inherit;
        position: absolute;
        top: 0;
        left: 0;
        background-color: rgba(126, 126, 126, 0.5);
        display: flex;
        justify-content: center;
        align-items: center;
        text-align: center;

        .text {
            width: 40px;
            color: #ffffff;
            font-weight: bold;
            font-size: 12px;
        }
    }
}
</style>
