<template>
    <div class="mr-12 tag-wrp" :style="tagWrpStyle">
        <span>{{ label }}</span>
        <b-button class="remove-mobile-btn p-0" v-ripple.400="'rgba(113, 102, 240, 0.15)'" variant="flat-primary" @click="$emit('remove', { id, label })">x</b-button>
    </div>
</template>
<script>
//通知方式的标签样式，在评价--》评价设置中使用
export default {
    props: {
        label: {
            type: [String, Number],
            default: ''
        },
        id: {
            type: [String, Number],
            default: ''
        },
        borderColor: {
            type: String,
            default: '#cac9cc'
        },
        color: {
            type: String,
            default: '#7a6ff0'
        }
    },
    computed: {
        tagWrpStyle() {
            return `border: 1px solid ${this.borderColor};color:${this.color}`;
        }
    }
};
</script>

<style scoped lang="scss">
.tag-wrp {
    display: flex;
    align-items: center;
    border-radius: 8px;
    padding: 4px 10px;
    box-sizing: border-box;
}
.remove-mobile-btn {
    width: 20px;
    height: 20px;
    cursor: pointer;
    margin-left: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
}
</style>
