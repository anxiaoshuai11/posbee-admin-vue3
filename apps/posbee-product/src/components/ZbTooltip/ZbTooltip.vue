<template>
    <span class="zb-tooltip" :title="content">
        <slot></slot>
    </span>
</template>

<script>
export default {
    name: 'ZbTooltip',
    props: {
        content: {
            type: String,
            default: ''
        },
        placement: {
            type: String,
            default: 'top-start'
        }
    }
};
</script>

<style scoped>
.zb-tooltip {
    display: inline-flex;
    align-items: center;
}
</style>
