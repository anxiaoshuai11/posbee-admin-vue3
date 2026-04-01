<template>
    <div class="fronteats-container">
        <iframe :src="webviewSrc" class="fronteats-webview" @load="handleLoad"></iframe>
    </div>
</template>

<script>
export default {
    data() {
        return {
            webviewSrc: '/src/static/html/contact.html'
        };
    },
    mounted() {
        window.addEventListener('message', this.handleMessage);
    },
    beforeUnmount() {
        window.removeEventListener('message', this.handleMessage);
    },
    methods: {
        handleLoad() {},
        handleMessage(event) {
            if (event.data && event.data.type === 'navigateTo') {
                this.navigateToPage(event.data.path);
            }
        },
        navigateToPage(path) {
            this.$router.push(path).catch((err) => {
                // console.error('导航失败:', err);
                window.location.hash = '#' + path;
            });
        }
    }
};
</script>

<style scoped lang="scss">
.fronteats-container {
    width: 100vw !important;
    height: 100vh !important;
    overflow: hidden !important;
    position: relative !important;
    max-width: none !important;
}

.fronteats-webview {
    width: 100% !important;
    height: 100% !important;
    border: none !important;
    outline: none !important;
    max-width: none !important;
    overflow: hidden !important;
}
</style>
