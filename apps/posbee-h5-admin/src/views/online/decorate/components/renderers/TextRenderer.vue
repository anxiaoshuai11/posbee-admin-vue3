<template>
    <div class="preview-card text-card" :style="componentStyle">{{ componentItem.contentConfig.content || componentItem.contentConfig.title || '文本内容' }}</div>
</template>

<script>
export default {
    name: 'TextRenderer',
    props: {
        // 画布中的文本类组件数据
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

.text-card {
    min-height: 56px;
    border: 1px dashed #cecece;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #666;
    font-size: 14px;
}
</style>
