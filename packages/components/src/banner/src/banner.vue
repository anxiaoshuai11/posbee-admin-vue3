<template>
    <div class="pb-banner" :style="bannerStyle">
        <div class="pb-banner__text">{{ title || '轮播图' }}</div>
    </div>
</template>

<script>
export default {
    name: 'PbBanner',
    props: {
        title: {
            type: String,
            default: ''
        },
        radius: {
            type: [Number, String],
            default: 0
        },
        marginTop: {
            type: [Number, String],
            default: 0
        },
        marginBottom: {
            type: [Number, String],
            default: 0
        },
        marginLeft: {
            type: [Number, String],
            default: 0
        },
        marginRight: {
            type: [Number, String],
            default: 0
        },
        height: {
            type: [Number, String],
            default: 220
        }
    },
    computed: {
        bannerStyle() {
            const toPx = (value) => `${Number(value) || 0}px`;
            return {
                borderRadius: toPx(this.radius),
                marginTop: toPx(this.marginTop),
                marginBottom: toPx(this.marginBottom),
                marginLeft: toPx(this.marginLeft),
                marginRight: toPx(this.marginRight),
                height: toPx(this.height)
            };
        }
    }
};
</script>

<style lang="scss" scoped>
.pb-banner {
    width: 100%;
    background: #fff;
    border: 1px solid #d9d9d9;
    position: relative;
}

.pb-banner__text {
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 56px;
    color: #e1e1e1;
    font-weight: 700;
}
</style>
