<template>
    <div class="longWrp" role="button">
        <button class="longWrp-btn" @click.stop="$emit('click')">{{ text }}</button>
    </div>
</template>

<script>
export default {
    props: {
        text: {
            type: String,
            default: '保存'
        }
    }
};
</script>

<style lang="scss" scoped>
.longWrp {
    width: inherit;
    &-btn {
        width: 100%;
        height: 56px;
        background-color: #7469f4;
        border-radius: 28px;
        color: #ffffff;
        font-size: 18px;
        line-height: 25px;
        font-weight: bold;
        border: none;
    }
}
</style>
