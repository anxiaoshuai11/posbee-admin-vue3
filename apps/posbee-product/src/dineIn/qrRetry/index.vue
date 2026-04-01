<template>
    <div class="qrRetry">
        <div class="headWrp">{{ $t('youCheck') }}</div>
        <div class="content">
            <div class="content-item">
                <img class="wait-checkout" src="@/assets/images/common/wait.gif" alt="" />
                <span>{{ $t('qrRetryTip1') }}</span>
                <span class="text">{{ $t('qrRetryTip2') }}</span>
                <span class="retry" @click="retry">{{ $t('reTry') }}</span>
            </div>
        </div>
    </div>
</template>

<script>
import { getQrStatus } from '@/api/modules/order';
import { useGlobalStore } from '@/store/global';
import { useMainStore } from '@/store';
import { online_pay } from '@/api/modules/order.js';
import { showLoadingToast, closeToast } from 'vant';

export default {
    data() {
        return {
            payInfo: null
        };
    },
    computed: {
        seatId() {
            return useGlobalStore().seatId;
        }
    },
    mounted() {
        const payInfo = this.$route.query.payInfo ? JSON.parse(this.$route.query.payInfo) : null;
        this.payInfo = payInfo;
    },
    methods: {
        async retry() {
            showLoadingToast({ message: this.$t('loading'), forbidClick: true, duration: 0 });
            const res = await getQrStatus({
                tableId: this.seatId
            });
            closeToast();
            if (res.data) {
                if (this.payInfo) {
                    this.goPaly(this.payInfo);
                } else {
                    this.$router.push('/dineIn/qrOrder/index');
                }
            }
        },
        async goPaly(data) {
            showLoadingToast({ message: this.$t('loading'), forbidClick: true, duration: 0 });
            const mainStore = useMainStore();
            try {
                const res = await online_pay(data);
                if (res.code == '10005') {
                    this.$router.push('/pos/accountCancel/accountCancel');
                }
                if (res.code === '10001') {
                    return;
                }
                if (res.code === '500') {
                    this.$toast(res.msg);
                    return;
                }
                if (res.data.orderId) {
                    mainStore.clearCart();
                    this.$router.replace({
                        path: '/dineIn/orderDetail/index',
                        query: {
                            orderId: res.data.orderId,
                            pay: true,
                            jump: true
                        }
                    });
                }
            } catch (e) {
                console.log('error');
            } finally {
                closeToast();
            }
        }
    }
};
</script>

<style lang="scss" scoped>
.qrRetry {
    width: 100%;
    min-height: 100vh;
    background-color: #f5f5f5;
    display: flex;
    flex-direction: column;
    .headWrp {
        position: sticky;
        top: 0;
        height: 41px;
        width: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 18px;
        font-weight: 500;
        color: #333333;
        background-color: #ffffff;
    }
    .content {
        flex: 1;
        .content-item {
            margin: 153px auto 0 auto;
            width: fit-content;
            height: fit-content;
            display: flex;
            flex-direction: column;
            align-items: center;
            .wait-checkout {
                margin-bottom: 24px;
                width: 109px;
                height: 75px;
            }
            .text {
                margin-bottom: 30px;
            }
            .retry {
                font-size: 14px;
                font-weight: 500;
                color: #7469f4;
                cursor: pointer;
            }
        }
    }
}
</style>
