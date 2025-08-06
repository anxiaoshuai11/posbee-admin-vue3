<template>
    <div class="vue-color-container">
        <chrome-picker :value="titleColor" @input="updateTitleColor"></chrome-picker>
    </div>
</template>
<script>
import { Chrome } from 'vue-color';
export default {
    components: { 'chrome-picker': Chrome },
    props: {
        visible: {
            type: Boolean,
            default: false
        },
        color: {
            type: String,
            default: '#ffffff'
        }
    },
    watch: {
        color: {
            handler(val) {
                this.titleColor = val;
            },
            immediate: true
        }
    },
    data() {
        return {
            titleColor: '#ffffff'
        };
    },
    methods: {
        updateTitleColor(color) {
            this.titleColor = color.hex;
            this.$emit('save', this.titleColor);
        },
        handleSave() {
            this.$emit('save', this.titleColor);
        },
        handleClose() {
            this.$emit('close');
        }
    }
};
</script>
<style lang="scss" scoped>
.vue-color-container {
    position: absolute;
    top: 0;
    right: -30px;
    width: 100%;
    height: 100%;
    background-color: rgba(0, 0, 0, 0.5);
    z-index: 1000;
}
</style>
