<template>
    <div class="accountWrp">
        <div class="account-header">
            <div class="account-header-top">
                <img class="avatar common" :class="[merchant.logo ? 'common' : '']" :src="merchant.logo" alt="avatar" />
                <div class="customer">{{ merchant.merchantName }}</div>
                <img class="icon" src="../../assets/images/destory/right_icon.png" alt="right icon" />
            </div>
            <div class="account-header-address">
                <img class="mark-icon" src="../../assets/images/destory/mark.png" alt="address icon" />
                <div class="text">{{ merchant.address }}</div>
            </div>
        </div>
        <div class="account-content">
            <img class="image" src="../../assets/images/destory/close.png" alt="close icon" />
            <div class="des">Shop Closed</div>
        </div>
    </div>
</template>

<script>
import { get_merchant_id } from '@/api/modules/home.js';
import { useMainStore } from '@/store'
export default {
    data() {
        return {
            merchant: {}
        };
    },
    computed: {
        mId() { return useMainStore().mId }
    },
    mounted() {
        this.getMerchantDetail();
    },
    methods: {
        async getMerchantDetail() {
            const res = await get_merchant_id(this.mId);
            const { isDel } = res.data;
            if (isDel == 0) {
                this.$router.replace('/pos/home/home');
            }
            this.merchant = res.data;
        }
    }
};
</script>

<style scoped lang="scss">
.accountWrp {
    width: 100%;
    min-height: 100vh;
    background: #f7f7f7;
}
.account {
    &-header {
        width: 100%;
        height: 135px;
        background: rgba(0, 0, 0, 0.6);
        backdrop-filter: blur(2.5px);
        color: #fff;
        padding: 16px 23px 0 16px;
        box-sizing: border-box;
        &-top {
            display: flex;
            align-items: center;
            .avatar {
                width: 40px;
                height: 40px;
                flex-shrink: 0;
            }
            .common {
                border-radius: 40px;
                border: 1px solid #fff;
            }
            .customer {
                font-family: Inter;
                font-size: 24px;
                font-weight: 700;
                margin-left: 12px;
                margin-right: 4.5px;
            }
            .icon {
                width: 15.5px;
                height: 18px;
                margin-top: 3px;
                flex-shrink: 0;
            }
        }
        &-address {
            display: flex;
            align-items: flex-start;
            margin-top: 16px;
            .mark-icon {
                width: 18px;
                height: 18px;
                margin-right: 8px;
                flex-shrink: 0;
            }
            .text {
                font-size: 12px;
                font-weight: 400;
                font-family: PingFang SC;
            }
        }
    }
    &-content {
        display: flex;
        flex-direction: column;
        justify-content: center;
        margin: 84px auto 0;
        .image {
            width: 70px;
            height: 70px;
            flex-shrink: 0;
            margin: 0 auto;
        }
        .des {
            color: #636363;
            text-align: center;
            font-family: PingFang SC;
            font-size: 16px;
            font-weight: 500;
            margin-top: 20px;
        }
    }
}
</style>
