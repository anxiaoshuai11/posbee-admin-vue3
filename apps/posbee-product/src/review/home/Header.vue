<template>
    <div class="merchant">
        <div class="detail">
            <div class="logo">
                <img style="width: 100%; height: 100%" v-if="merchantDetail.logo" :src="merchantDetail.logo" />
            </div>
            <div class="name">{{ merchantDetail.merchantName }}</div>
        </div>
        <div class="info-wrp">
            <img class="icon" src="@/assets/images/common/icon_address_light.png" alt="address" />
            <span>{{ merchantDetail.address }}</span>
        </div>
        <div class="info-wrp">
            <img class="icon" src="@/assets/images/common/icon_mobile_light.png" alt="mobile" />
            <span>{{ concatMobile }}</span>
        </div>
        <div class="line"></div>
    </div>
</template>

<script>
import { useMainStore } from '@/store';
import { phoneFormat } from '@/utils/index.js';

export default {
    data() {
        return {};
    },
    computed: {
        merchantInfo() {
            return useMainStore().merchantInfo;
        },
        merchantDetail() {
            return this.merchantInfo.merchantDetail || {};
        },
        concatMobile() {
            return this.merchantDetail.concatMobile ? phoneFormat(this.merchantDetail.concatMobile) : '';
        }
    },
    methods: {}
};
</script>

<style scoped lang="scss">
.merchant {
    width: 100%;
    padding-left: 20px;
    padding-right: 20px;
    padding-top: 13px;
    box-sizing: border-box;
    .detail {
        width: 100%;
        display: flex;
        align-items: center;

        .logo {
            width: 40px;
            height: 40px;
            border-radius: 10px;
            background-color: rgba(245, 245, 245, 0.83);
        }
        .name {
            font-size: 24px;
            font-weight: bold;
            margin-left: 20px;
        }
    }
    .info-wrp {
        display: flex;
        align-items: center;
        margin-top: 10px;
        color: #666666;
        font-size: 12px;

        .icon {
            width: 18px;
            height: 18px;
            margin-right: 10px;
        }
    }
    .line {
        width: 100%;
        margin-top: 30px;
        height: 1px;
        background: repeating-linear-gradient(to right, #bebebe 0 6px, transparent 8px 12px);
    }
}
</style>
