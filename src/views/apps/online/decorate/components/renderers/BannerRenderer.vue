<template>
    <div class="preview-card banner-card" :style="componentStyle">
        <div class="banner-text">{{ componentItem.contentConfig.title || '轮播图' }}</div>
    </div>
</template>

<script>
export default {
    name: 'BannerRenderer',
    props: {
        // 画布中的轮播图组件数据
        componentItem: {
            type: Object,
            required: true
        }
    },
    computed: {
        componentStyle() {
            // 从 styleConfig 转成可直接渲染的内联样式
            const style = this.componentItem.styleConfig || {};
            return {
                borderRadius: `${style.radius || 0}px`,
                marginTop: `${style.pt || 0}px`,
                marginBottom: `${style.pb || 0}px`,
                marginLeft: `${style.pl || 0}px`,
                marginRight: `${style.pr || 0}px`
            };
        }
    }
};
</script>

<style lang="scss" scoped>
.preview-card {
    width: 100%;
    background: #fff;
}

.banner-card {
    height: 220px;
    border: 1px solid #d9d9d9;
    position: relative;
}

.banner-text {
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 56px;
    color: #e1e1e1;
    font-weight: 700;
}
</style>
