<template>
    <div class="cropper">
        <NavBar :title="title"></NavBar>
        <iframe :src="webViewSrc" :style="webViewStyles" frameborder="0"></iframe>
    </div>
</template>

<script>
import { useMainStore } from '@/store'
import NavBar from '@/components/NavBar/NavBar.vue';

export default {
    components: {
        NavBar
    },
    data() {
        return {
            title: '',
            webViewSrc: '',
            screenHeight: 0,
            rightName: null,
            type: null
        };
    },
    computed: {
        isLogin() { return useMainStore().isLogin },
        webViewStyles() {
            return `width: 100%;height: ${this.screenHeight - 60}px;border: none;`;
        }
    },
    mounted() {
        this.screenHeight = window.innerHeight;
        this.initData(this.$route.query);
    },
    methods: {
        initData(options) {
            if(!options) {
                return
            }
            this.title = options.title || '';
            this.webViewSrc = options.webViewSrc || '';
            if (options.rightName) {
                this.rightName = options.rightName;
            }
            if (options.type) {
                this.type = options.type;
            }
        },
        rightClick() {
            if (this.type == 4) {
                this.$router.push('/pos/wait/index');
            } else if (this.type == 5) {
                this.$router.push('/pos/reservation/index');
            }
        }
    }
};
</script>

<style lang="scss" scoped>
.cropper {
    width: 100%;
    height: 100vh;
    display: flex;
    flex-direction: column;
}
.navbar {
    height: 60px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #fff;
    border-bottom: 1px solid #eee;
    .navbar-title {
        font-size: 16px;
        font-weight: 500;
    }
}
iframe {
    flex: 1;
    border: none;
}
.right {
    color: #333333;
    font-size: 14px;
    line-height: 19.5px;
    font-weight: 500;
}
</style>
