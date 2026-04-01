<template>
    <div class="report-title">
        {{ title }}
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
.report-title {
    padding-left: 14px;
    border-left: 6px solid #695aff;
    font-size: 18px;
    font-weight: 700;
    margin: 20px 0;
}

@media screen and (max-width: 750px) {
    .report-title {
        font-size: 1.2rem;
        margin: 15px 0;
        border-left: 0.3rem solid #695aff;
    }
}
</style>
