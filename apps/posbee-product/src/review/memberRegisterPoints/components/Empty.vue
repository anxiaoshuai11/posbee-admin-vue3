<template>
    <div class="empty">
        <div class="merchant">
            <img :src="merchantDetail.logo" class="logo" />
            <span class="merchant-name">{{ merchantDetail.merchantName }}</span>
        </div>
        <div class="content">
            <img v-if="!isUpload" class="empty-icon" src="@/assets/review/empty_points.png" />
            <div class="title" v-if="isUpload">
                <div>Order data is being generated.</div>
                <div>Please try again later.</div>
            </div>
            <div class="title" v-else>This receipt has expired</div>
            <div class="online-btn" @click="goToOnlineorderFun">Go To Online Order</div>
        </div>
    </div>
</template>

<script>
import { useMainStore } from '@/store';

export default {
    computed: {
        merchantInfo() {
            return useMainStore().merchantInfo;
        },
        merchantDetail() {
            return this.merchantInfo.merchantDetail;
        }
    },
    props: {
        isUpload: {
            type: Boolean,
            default: false
        }
    },
    methods: {
        goToOnlineorderFun() {
            if (this.merchantDetail?.mid) {
                this.$router.push({
                    path: `/pos/home/home?mid=${this.merchantDetail.mid}`
                });
            } else {
                this.$toast('MID error');
            }
        }
    }
};
</script>

<style scoped lang="scss">
.empty {
    width: 100%;
    background-color: #ffffff;
    .merchant {
        width: 100%;
        padding: 20px 20px 45px 20px;
        display: flex;
        justify-content: start;
        align-items: center;
        box-sizing: border-box;
        background-color: #f5f5f8;
    }
    .logo {
        width: 40px;
        height: 40px;
    }
    .merchant-name {
        font-size: 24px;
        font-weight: bold;
        margin-left: 10px;
    }
    .content {
        width: 100%;
        border-radius: 20px 20px 0 0;
        position: relative;
        top: -20px;
        background-color: #ffffff;
        display: flex;
        flex-direction: column;
        align-items: center;
        padding-top: 65px;
        box-sizing: border-box;
    }
    .empty-icon {
        width: 197px;
        height: 154px;
    }
    .title {
        font-weight: bold;
        font-size: 24px;
        margin-top: 25px;
        text-align: center;
    }
    .online-btn {
        padding: 13px 53px;
        background-color: #7469f4;
        border-radius: 30px;
        color: #ffffff;
        font-size: 18px;
        margin-top: 30px;
        cursor: pointer;
    }
}
</style>
