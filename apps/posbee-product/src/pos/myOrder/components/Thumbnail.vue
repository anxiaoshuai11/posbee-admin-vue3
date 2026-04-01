<template>
    <div class="scrollWrp">
        <div class="scrollWrp--scroll">
            <div class="scrollWrp--scroll--ulWrp">
                <div class="scrollWrp--scroll--ulWrp--liWrp"></div>
                <div class="scrollWrp--scroll--ulWrp--liWrp"></div>
                <div class="scrollWrp--scroll--ulWrp--liWrp"></div>
                <div class="scrollWrp--scroll--ulWrp--liWrp"></div>
                <div class="scrollWrp--scroll--ulWrp--liWrp"></div>
            </div>
        </div>
        <div class="scrollWrp--priceWrp">
            <div class="scrollWrp--priceWrp-price">$30.00</div>
            <div class="scrollWrp--priceWrp-quantity">共5件</div>
        </div>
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
.scrollWrp {
    width: 100%;
    height: 60px;
    margin-top: 14px;
    position: relative;

    &--scroll {
        width: 100%;
        height: inherit;
        min-width: 0;
        overflow-x: auto;
        overflow-y: hidden;
        -webkit-overflow-scrolling: touch;

        &--ulWrp {
            width: fit-content;
            height: inherit;
            display: flex;

            &--liWrp {
                width: 60px;
                height: 60px;
                background-color: #bfa;

                &:nth-child(n + 2) {
                    margin-left: 8px;
                }
            }
        }
    }

    &--priceWrp {
        width: 84px;
        height: 60px;
        background-color: rgba(255, 255, 255, 0.9);
        position: absolute;
        right: 0;
        top: 0;
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;

        &-price {
            font-weight: bold;
            font-size: 14px;
            line-height: 17px;
            color: #333333;
        }

        &-quantity {
            color: #666666;
            font-weight: 400;
            font-size: 12px;
            line-height: 17px;
            margin-top: 4px;
        }
    }
}
</style>
