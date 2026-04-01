<template>
    <div class="wp">
        <NavBar :title="navBarTitle" :isGoBack="false" @goBack="goBack"></NavBar>
        <div class="content">
            <Address :info="info"></Address>
            <WaitInfo :info="info" v-if="pageType === 'wait'"></WaitInfo>
            <PreInfo :info="info" v-if="pageType === 'pre'"></PreInfo>
            <!-- <div class="content--reamrkWrp">
                <div class="content--reamrkWrp-text">{{ $t('remarks') }}</div>
                <div class="content--reamrkWrp-content">{{ info.remark }}</div>
            </div> -->
        </div>
        <div class="footer" v-if="isShow">
            <div class="footer--btn" role="button" @click="open">{{ btnText }}</div>
        </div>
        <CancelModal ref="CancelModal" @confirm="cancel"></CancelModal>
    </div>
</template>

<script>
import Address from './components/Address.vue';
import WaitInfo from './components/WaitInfo.vue';
import PreInfo from './components/PreInfo.vue';
import NavBar from '@/components/NavBar/NavBar.vue';
import CancelModal from '@/components/CancelModal/CancelModal.vue';
import { get_wait_detail, get_reservation_detail } from '@/api/modules/order.js';
import { reservationCustomerCancel, waitCancel } from '@/api/modules/reservation';
import { showLoadingToast, closeToast } from 'vant';
export default {
    components: {
        NavBar,
        CancelModal,
        Address,
        WaitInfo,
        PreInfo
    },
    data() {
        return {
            //需要显示的页面类型（等位wait、预约pre）
            pageType: '',
            info: {},
            tid: ''
        };
    },
    computed: {
        navBarTitle() {
            return this.pageType === 'pre' ? this.$t('reservationDetails') : this.$t('waitingDetails');
        },
        closeText() {
            return this.pageType === 'pre' ? this.$t('cancelReservationPrompt') : this.$t('cancelWaitingPrompt');
        },
        btnText() {
            return this.pageType === 'pre' ? this.$t('cancelReservation') : this.$t('cancelWaiting');
        },
        isShow() {
            if (this.info.waitStatus === 1 || this.info.status === 1) {
                return true;
            }
            return false;
        }
    },
    mounted() {
        const option = this.$route.query;
        this.pageType = 'pre';
        this.tid = option.tid;
        if (option.type === 'wait') {
            this.getWaitDetail(option.tid);
        } else {
            this.getReservationDetail({ tId: option.tid });
        }
    },
    methods: {
        async getWaitDetail(tid) {
            showLoadingToast({ message: this.$t('loading'), forbidClick: true, duration: 0 });
            const res = await get_wait_detail(tid).finally(() => {
                closeToast();
            });
            if (res.code === '200') {
                this.info = res.data;
            }
        },
        async getReservationDetail(params) {
            showLoadingToast({ message: this.$t('loading'), forbidClick: true, duration: 0 });
            const res = await get_reservation_detail(params).finally(() => {
                closeToast();
            });
            if (res.code === '200') {
                this.info = res.data;
            }
        },
        cancel() {
            this.pageType === 'pre' ? this.PUTReservationCustomerCancel() : this.DELETEWaitCancel();
        },
        // 取消预约
        async PUTReservationCustomerCancel() {
            const res = await reservationCustomerCancel(this.info.tid).finally(() => {
                this.close();
            });
            if (res.code == 200) {
                uni.showToast({
                    title: this.$t('reservationCancelled'),
                    duration: 2000
                });
                this.getReservationDetail({ tId: this.info.tid });
            }
        },
        // 取消等位
        async DELETEWaitCancel() {
            const res = await waitCancel(this.tid).finally(() => {
                this.close();
            });
            if (res.code == 200) {
                uni.showToast({
                    title: '取消等位成功',
                    duration: 2000
                });
                this.getWaitDetail(this.tid);
            }
        },
        // 打开对话框
        open() {
            if (this.pageType === 'wait') {
                this.$gtagFun('type_WaitDetailCancelWait');
            } else {
                this.$gtagFun('type_ReservationDetailCancelReservation');
            }
            this.$refs['CancelModal'].visible = true;
        },
        // 关闭对话框
        close() {
            this.$refs['CancelModal'].visible = false;
        },
        goBack() {
            this.$router.replace(`/pos/waitReservation/index`);
        }
    }
};
</script>

<style lang="scss" scoped>
.wp {
    width: 100%;
    min-height: 100vh;
    background-color: #f5f5f5;

    .content {
        width: inherit;
        padding: 12px 16px 0 16px;
        box-sizing: border-box;

        &--reamrkWrp {
            width: 100%;
            height: 44px;
            margin-top: 12px;
            background-color: #ffffff;
            border-radius: 8px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 0 16px;
            font-weight: bold;
            box-sizing: border-box;

            &-text {
                color: #999999;
                font-size: 14px;
                line-height: 20px;
            }
        }
    }
}

.footer {
    width: 100%;
    padding: 14px 16px;
    position: absolute;
    left: 0;
    bottom: 0;

    text-align: right;
    box-sizing: border-box;

    &--btn {
        margin: 0 20px;
        padding: 12.5px 20px;
        border: 1.5px solid #7469f4;
        color: #7469f4;
        font-size: 14px;
        text-align: center;
        border-radius: 30px;
        box-sizing: border-box;
    }
}
</style>
