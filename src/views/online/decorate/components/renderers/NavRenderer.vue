<template>
    <div class="preview-card nav-card" :style="componentStyle">
        <div class="nav-left">
            <feather-icon icon="MapPinIcon" size="14" />
            <span class="ml-4">{{ componentItem.contentConfig.title || 'Location Name' }}</span>
        </div>
        <div class="nav-right">
            <span class="order-btn">Order Online</span>
            <feather-icon icon="MenuIcon" size="16" class="ml-8" />
        </div>
    </div>
</template>

<script>
export default {
    name: 'NavRenderer',
    props: {
        // 画布中的导航组件数据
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

.nav-card {
    height: 48px;
    border: 1px solid #d9d9d9;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0 10px;
}

.nav-left {
    display: flex;
    align-items: center;
    font-size: 14px;
    font-weight: 700;
    color: #222;
}

.nav-right {
    display: flex;
    align-items: center;
}

.order-btn {
    background: #b12e21;
    color: #fff;
    border-radius: 4px;
    font-size: 12px;
    padding: 2px 10px;
}
</style>
