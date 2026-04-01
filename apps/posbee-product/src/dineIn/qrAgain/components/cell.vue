<template>
    <div class="cell" :class="{ isblod: isblod }">
        <div class="cell_titel">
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
        title: { type: [String, Number], default: '' },
        text: { type: [String, Number], default: '' },
        isblod: { type: Boolean, default: false }
    }
};
</script>

<style lang="scss" scoped>
.cell {
    padding: 10px 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 14px;
    .cell_titel { color: #999; flex: 0.8; }
    .cell_right { text-align: right; flex: 1.2; overflow-wrap: break-word; }
}
.isblod { font-size: 17px !important; font-weight: 600 !important; }
</style>
