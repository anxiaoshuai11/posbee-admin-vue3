<template>
    <div class="wrapper">
        <div class="wrapper-merchant">{{ info.merchantName }}</div>
        <div class="wrapper--content">
            <div class="wrapper--content--iconWrp">
                <img class="image" src="@/assets/images/wpDetail/icon_address.png" alt="address icon" />
            </div>
            <div class="wrapper--content-address">{{ info.address }}</div>
        </div>
        <div class="wrapper--content">
            <div class="wrapper--content--iconWrp">
                <img class="image" src="@/assets/images/wpDetail/icon_mobile.png" alt="mobile icon" />
            </div>
            <div class="wrapper--content-address">+1 {{ info.concatMobile }}</div>
        </div>
        <img class="wrapper-logo" src="@/assets/images/wpDetail/icon_logo2.png" @click="toGoogleMap" alt="icon" />
    </div>
</template>

<script>import { useMainStore } from '@/store'

export default {
    data() {
        return {};
    },
    props: {
        info: {
            type: Object,
            default: () => {}
        }
    },
    computed: {
        merchantDetail() { return useMainStore().merchantDetail }
    },
    methods: {
        toGoogleMap() {
            this.$router.push({
                path: '/pos/googleMap/googleMap',
                query: {
                    address: this.merchantDetail.address
                }
            });
        }
    }
};
</script>

<style lang="scss" scoped>
.wrapper {
    width: 100%;
    background-color: #ffffff;
    padding: 16px;
    box-sizing: border-box;
    border-radius: 15px;
    position: relative;
    &-merchant {
        width: 80%;
        font-weight: 500;
        font-size: 16px;
        line-height: 19.5px;
        color: #000000;
    }
    &--content {
        width: 100%;
        display: flex;
        align-items: flex-start;
        margin-top: 12px;
        &--iconWrp {
            width: 14px;
            height: 14px;
            margin: 0;
            .image {
                width: 14px;
                height: 14px;
            }
        }
        &-address {
            font-weight: 400;
            font-size: 13px;
            line-height: 17px;
            color: #666666;
            margin-left: 5px;
        }
    }
    &-logo {
        position: absolute;
        top: 17px;
        right: 16px;
        width: 18px;
        height: 18px;
    }
}
</style>
