<template>
    <div>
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
    methods: {
        closeOverlay() {
            this.$emit('closeModal');
        }
    }
};
</script>

<style scoped>
.overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100vh;
    background-color: rgba(0, 0, 0, 0.5);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 999;
    -webkit-overflow-scrolling: touch;
    touch-action: none;
}

.overlay-content {
    width: 100%;
}

.slide-up-view {
    position: fixed;
    bottom: -100%;
    left: 0;
    right: 0;
    animation: slideUp 0.5s forwards;
}

@keyframes slideUp {
    from {
        transform: translateY(100%);
    }
    to {
        transform: translateY(0);
    }
}
</style>
