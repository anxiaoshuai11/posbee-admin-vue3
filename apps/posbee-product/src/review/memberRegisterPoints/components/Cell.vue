<template>
    <div class="cell">
        <div class="cell-title">
            <slot name="title">{{ title }}</slot>
        </div>
        <div class="cell_right u-line-2">
            <slot name="text">{{ text }}</slot>
        </div>
    </div>
</template>

<script>
export default {
    props: {
        title: {
            type: [String, Number],
            default: ''
        },
        text: {
            type: [String, Number, Object],
            default: ''
        }
    }
};
</script>

<style lang="scss" scoped>
.cell {
    padding: 8px 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 14px;

    .cell-title {
        color: #666666;
        flex: 0.8;
    }

    .cell-right {
        text-align: right;
        flex: 1.2;
        overflow-wrap: break-word;
        color: #333333;
    }
}
</style>
