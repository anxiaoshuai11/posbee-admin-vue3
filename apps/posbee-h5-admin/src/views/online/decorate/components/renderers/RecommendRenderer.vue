<template>
    <div class="preview-card recommend-card" :style="componentStyle">
        <div class="recommend-header">
            <div class="title">{{ componentItem.contentConfig.title || 'Featured products' }}</div>
            <div class="view-btn">{{ componentItem.contentConfig.buttonText || 'View Menu >' }}</div>
        </div>
        <div class="recommend-grid">
            <div v-for="item in 4" :key="item" class="product-card">
                <div class="img"></div>
                <div class="name">Item Name</div>
            </div>
        </div>
    </div>
</template>

<script>
export default {
    name: 'RecommendRenderer',
    props: {
        // 画布中的推荐菜组件数据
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

.recommend-card {
    padding: 10px;
}

.recommend-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;
}

.title {
    font-size: 16px;
    font-weight: 700;
}

.view-btn {
    border: 1px solid #ddd;
    border-radius: 4px;
    padding: 3px 8px;
    font-size: 12px;
}

.recommend-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 8px;
}

.img {
    height: 78px;
    background: linear-gradient(135deg, #f0f0f0, #dcdcdc);
}

.name {
    margin-top: 4px;
    font-size: 13px;
    color: #333;
}
</style>
