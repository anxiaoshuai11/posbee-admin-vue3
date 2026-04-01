<template>
    <div v-show="visible" class="toast" :style="style">
        <img class="imgs" :src="img" :style="imgStyle" />
        <div>{{ message }}</div>
    </div>
</template>

<script>
export default {
    data() {
        return {
            visible: false,
            message: '',
            style: {},
            img: null,
            imgStyle: {}
        };
    },
    methods: {
        show(msg, duration = 2000, style, image, imgStyle) {
            this.message = msg;
            this.visible = true;
            this.style = style;
            this.img = image;
            this.imgStyle = imgStyle;
            setTimeout(() => {
                this.visible = false;
            }, duration);
        }
    }
};
</script>

<style lang="scss" scoped>
.toast {
    box-shadow: 0px 2px 10px rgba(0, 0, 0, 0.2);
    position: fixed;
    bottom: 50%;
    left: 50%;
    transform: translateX(-50%);
    padding: 5px 10px 15px 10px;
    background-color: rgba(0, 0, 0, 0.6);
    color: #fff;
    border-radius: 15px;
    font-size: 14px;
    z-index: 9999;
    text-align: center;
    .imgs {
        width: 70px;
        height: 70px;
    }
}
</style>
