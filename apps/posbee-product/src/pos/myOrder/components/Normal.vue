<template>
    <div class="normal">
        <div class="normal--imageWrp"></div>
        <div class="normal--contentWrp">
            <div class="normal--contentWrp-title">商品名称</div>
            <div class="normal--contentWrp-remark">尺寸规格</div>
        </div>
        <div class="normal--priceWrp">
            <div class="normal--priceWrp-price">$30.00</div>
            <div class="normal--priceWrp-quantity">共5件</div>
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
.normal {
    width: 100%;
    padding-top: 14px;
    display: flex;
    &--imageWrp {
        width: 44px;
        height: 44px;
        background-color: #bfa;
    }
    &--contentWrp {
        margin-left: 8px;
        width: 60%;
        &-title {
            color: #333333;
            font-weight: bold;
            font-size: 14px;
            line-height: 19.5px;
        }
        &-remark {
            color: #999999;
            font-weight: 400;
            font-size: 12px;
            line-height: 17px;
            margin-top: 4px;
        }
    }

    &--priceWrp {
        background-color: rgba(255, 255, 255, 0.9);
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        margin-right: 0;
        margin-left: auto;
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
