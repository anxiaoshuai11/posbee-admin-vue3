<template>
    <div class="qrOrder"></div>
</template>
<script>
export default {
    data() {
        return {};
    },
    async mounted() {
        this.$router.replace({
            path: '/pos/login/index',
            query: this.$route.query
        });
    }
};
</script>
<style lang="scss" scoped></style>
