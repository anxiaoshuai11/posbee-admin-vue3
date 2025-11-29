<template>
    <div class="color-box border" :style="{ background: color }" @click.stop @mousedown="openPickerFun">
        <div class="mask" v-if="visible" @click.stop="closePickerFun"></div>
        <chrome-picker v-show="visible" :class="position" :value="color" @input="updateColor"></chrome-picker>
    </div>
</template>
<script>
// 颜色选择器组件
import { Chrome } from 'vue-color';
export default {
    components: { 'chrome-picker': Chrome },
    props: {
        color: {
            type: String,
            default: '#ffffff'
        },
        //选择器的位置
        position: {
            type: String,
            default: 'bottom'
        },
        preventMousedown: {
            type: Boolean,
            default: false
        }
    },
    data() {
        return {
            visible: false
        };
    },
    methods: {
        updateColor(color) {
            this.$emit('change', color);
            this.$emit('update:color', color.hex8);
        },
        closePickerFun() {
            this.visible = false;
            this.$emit('visibleChange', false);
        },
        openPickerFun(event) {
            if (this.preventMousedown) {
                // 根据 props 决定是否阻止
                event.preventDefault();
            }
            this.visible = true;
            this.$emit('visibleChange', true);
        }
    }
};
</script>
<style lang="scss" scoped>
.mask {
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    z-index: 100;
}
.color-box {
    width: 34px;
    height: 34px;
    border-radius: 10px;
    cursor: pointer;
    position: relative;
    .bottom {
        position: absolute;
        top: 40px;
        left: 0;
        z-index: 999;
    }
    .top {
        position: absolute;
        bottom: 40px;
        left: 0;
        z-index: 999;
    }
    .left {
        position: absolute;
        top: 0;
        right: 40px;
        z-index: 999;
    }
    .right {
        position: absolute;
        top: 0;
        left: 40px;
        z-index: 999;
    }
}
</style>
