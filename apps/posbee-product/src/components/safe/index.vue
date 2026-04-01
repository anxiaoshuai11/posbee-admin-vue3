<template>
    <div class="safe">
        <div class="tearms">
            <div>@2025 Copyright.</div>
            <div class="link" @click="jump">Terms and Conditions</div>
        </div>
        <div class="imgList">
            <img class="iconBase" src="@/assets/images/safe/visa.png" />
            <img class="iconBase" src="@/assets/images/safe/amex.png" />
            <img class="iconBase" src="@/assets/images/safe/circle.png" />
            <img class="iconBase" src="@/assets/images/safe/disc.png" />
            <img class="iconBase" src="@/assets/images/safe/pay.png" />
        </div>
        <div class="power">Powered by Front</div>
    </div>
</template>

<script>
export default {
    methods: {
        jump() {
            this.$router.push('/pos/safeText/index');
        }
    }
};
</script>

<style lang="scss" scoped>
.safe {
    display: flex;
    flex-direction: column;
    align-items: center;
    color: #666666;
    font-size: 12px;
    line-height: 17px;
    font-size: 400;
    .tearms {
        display: flex;
        .link {
            border-bottom: 1px solid #999999;
            cursor: pointer;
        }
    }
    .imgList {
        margin-top: 6px;
        display: flex;
        .iconBase {
            width: 29px;
            height: 18px;
            margin-right: 5px;
        }
    }
    .power {
        margin-top: 6px;
    }
}
</style>
