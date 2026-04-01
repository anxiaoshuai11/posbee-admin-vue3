<template>
    <div class="shop">
        <ShoppingCart :tarBar="false" showGoBack></ShoppingCart>
    </div>
</template>

<script>
export default {
    data() {
        return {};
    }
};
</script>

<style lang="scss" scoped>
.shop {
    width: 100%;
    padding-bottom: 65px;
}
</style>
