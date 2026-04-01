<template>
    <div>
        <!-- 遮罩层 -->
        <div v-if="showOverlay" class="overlay" :class="{ 'slide-up-view': needAnimation }" @click="closeOverlay">
            <slot></slot>
        </div>
    </div>
</template>

<script>
export default {
    props: {
        showOverlay: {
            type: Boolean,
            default: false
        },
        needAnimation: {
            type: Boolean,
            default: false
        }
    },
    watch: {
        showOverlay: {
            handler(val) {
                //隐藏掉全局的滚轴 避免穿透
                // const wrapper = document.querySelector('uni-page-wrapper');
                // wrapper.style.overflow = val ? 'hidden' : 'visible';
            },
            immediate: true
        }
    },
    methods: {
        // 关闭遮罩层的方法
        closeOverlay() {
            this.$emit('closeModal');
        }
    }
};
</script>

<style scoped>
/* 遮罩层样式 */
.overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100vh;
    background-color: rgba(0, 0, 0, 0.5); /* 半透明黑色背景 */
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 999; /* 保证在页面最上层 */
    -webkit-overflow-scrolling: touch; /* 使iOS上滚动流畅 */
    touch-action: none; /* 禁用触摸事件滚动 */
    bottom: 0;
}

/* 遮罩层内容样式 */
.overlay-content {
    width: 100%;
}

.slide-up-view {
    position: fixed;
    bottom: -100%; /* 初始位置在屏幕外 */
    left: 0;
    right: 0;
    animation: slideUp 0.5s forwards; /* 动画名称 | 持续时间 | 保持结束状态 */
}

/* 关键帧动画 */
@keyframes slideUp {
    from {
        transform: translateY(100%); /* 从底部开始 */
    }
    to {
        transform: translateY(0); /* 滑动到目标位置 */
    }
}
</style>
