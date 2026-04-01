<template>
    <div class="tag-container">
        <img class="tag-icon" src="@/assets/images/shopping/icon_show-nomeal.svg" alt="tag icon" />
        <div class="tag-text">{{ text }}</div>
    </div>
</template>

<script>
export default {
    name: 'StockTag',
    props: {
        text: {
            type: String,
            default: ''
        }
    }
};
</script>

<style scoped lang="scss">
.tag-container {
    min-width: fit-content;
    padding: 4px 5px;
    @include flex;
    font-size: 12px;
    font-weight: 400;
    color: #ff7b2f;
    border: 1px solid #ffb78e;
    background: #ffefe7;
    box-sizing: border-box;
    border-radius: 6px;

    .tag-icon {
        width: 12px;
        height: 12px;
        margin-right: 4px;
    }
    .tag-text {
    }
}
</style>
