<template>
    <div class="d-flex align-items-start">
        <div class="line" style="margin-top: 0.3rem"></div>
        <div class="ml-8 color333 font-weight-bolder font-medium-1">{{ title }}</div>
    </div>
</template>

<script>
export default {
    props: {
        title: {
            type: String,
            default: ''
        }
    }
};
</script>

<style lang="scss" scoped>
.line {
    width: 0.28rem;
    height: 1rem;
    background-color: #695aff;
}
</style>
