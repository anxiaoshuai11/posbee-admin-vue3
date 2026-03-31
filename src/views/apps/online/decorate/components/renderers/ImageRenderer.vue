<template>
    <div class="preview-card image-card" :style="componentStyle">图片组件</div>
</template>

<script>
export default {
    name: 'ImageRenderer',
    props: {
        // 画布中的图片组件数据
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

.image-card {
    min-height: 120px;
    border: 1px dashed #cecece;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #666;
    font-size: 14px;
}
</style>
