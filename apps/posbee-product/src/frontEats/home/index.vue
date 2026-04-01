<template>
    <div class="fronteats-container">
        <iframe :src="webviewSrc" class="fronteats-webview" @load="handleLoad"></iframe>
    </div>
</template>

<script>
export default {
    data() {
        return {
            webviewSrc: '/static/html/frontEats.html'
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
                console.error('导航失败:');
                window.location.hash = '#' + path;
            });
        }
    }
};
</script>

<style scoped lang="scss">
.fronteats-container {
    width: 100vw;
    height: 100vh;
    overflow: hidden;
    position: relative;
}

.fronteats-webview {
    width: 100%;
    height: 100%;
    border: none;
    outline: none;
    max-width: none;
    overflow: hidden;
}
</style>
