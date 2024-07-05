<template>
    <div class="check pt-8 pb-8 pl-16 pr-16 font-small-2 color999" :class="active ? 'check-active' : ''" @click="$emit('click')">
        <slot></slot>
    </div>
</template>

<script>
export default {
    props: {
        active: {
            type: Boolean,
            default: false
        }
    }
};
</script>

<style lang="scss" scoped>
.check {
    border: 1px solid #e6e6e6;
    border-radius: 0.28rem;
    cursor: pointer;
    padding-top: 0.42rem;
    padding-bottom: 0.42rem;
    margin-right: 1.14rem;
}

.check-active {
    background-color: #31c989;
    color: #ffffff;
    border: 1px solid #31c989;
}
</style>
