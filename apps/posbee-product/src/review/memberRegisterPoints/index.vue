<template>
    <div>
        <div class="points" v-if="!isEmpty" :style="{ backgroundColor: pointsBg }">
            <div class="merchant">
                <img :src="merchantDetail.logo" class="logo" />
                <span class="merchant-name">{{ merchantDetail.merchantName }}</span>
            </div>
            <div class="content">
                <div class="order-title">
                    <div>Your Order</div>
                    <div class="line"></div>
                </div>
                <OnlineOrderDetail v-if="type === 1" :orderDetail="orderDetail" />
                <PosOrderDetail v-if="type === 2" :posOrderDetail="posOrderDetail" />
            </div>
            <template v-if="showPointsCardModule">
                <div class="rebecca-wrp" v-if="pointsAlreadyEarned">
                    <div class="title">Welcome, {{ customerName }}!</div>
                    <div class="tips mt-50">
                        <div>Thank you for your order today!</div>
                        <div class="mt-10">
                            <span>You earned</span>
                            <span class="pts">{{ orderPoints === 1 ? `${orderPoints} Pt` : `${orderPoints} Pts` }}</span>
                            <span>on this order!</span>
                        </div>
                    </div>
                    <div class="info-card">
                        <div>
                            <span class="label">Member ID:</span>
                            <span class="value">+1 {{ memberId }}</span>
                        </div>
                        <div>
                            <span class="label">Points balance:</span>
                            <span class="value">{{ totalPoints === 1 ? `${totalPoints} Pt` : `${totalPoints} Pts` }}</span>
                        </div>
                        <div class="detail-wrp" v-if="availableCouponList.length && couponVisible">
                            <div>
                                <span class="label">Available coupons:</span>
                                <span class="value">{{ availableCouponList.length }}</span>
                            </div>
                            <div class="details-btn" @click="viewCouponDetails">View Details</div>
                        </div>
                    </div>
                </div>
                <div class="rewards-wrp" v-else>
                    <div class="title">Get Your Rewards Here</div>
                    <div class="mobile-input-wrp mt-40">
                        <input
                            type="tel"
                            class="mobile-input"
                            placeholder="Your phone number"
                            :value="mobile"
                            @input="handleInput($event.target.value)"
                        />
                    </div>
                    <input type="text" class="mobile-input mt-30" v-model="username" @input="handleUsernameInput" placeholder="Your name" maxlength="30" />
                    <div class="next-btn" @click="nextBtn">Next</div>
                    <div class="tips mt-40">
                        <span>Get free membership and get</span>
                        <span class="pts">{{ orderPoints === 1 ? `${orderPoints} Pt` : `${orderPoints} Pts` }}</span>
                        <span style="font-size: 14px">on this order!</span>
                    </div>
                    <div class="tips">Points are used for redemption.</div>
                </div>
                <div class="review-wrp" v-if="pointsAlreadyEarned">
                    <img class="card-bg" src="@/assets/review/card_backgrpoud.png" />
                    <div class="review-btn position-absolute" v-if="qrcodeType == 3" @click="goToReviewFun">How was our food?</div>
                </div>
            </template>

            <div class="points-after-tips" v-if="showPaymentTips">Please scan the QR code again after your payment is completed.</div>
            <div class="review-btn mx-auto" v-if="qrcodeType == 3 && !showPointsCardModule" @click="goToReviewFun">How was our food?</div>
            <ConfirmModal ref="confirmModal" :mobile="this.mobile" :username="this.username" @confirm="confirmBtn"></ConfirmModal>
        </div>
        <Empty v-else :isUpload="isUpload"></Empty>
    </div>
</template>

<script>
import ConfirmModal from './components/ConfirmModal.vue';
import Empty from './components/Empty.vue';
import { get_order_detail, offline_order_detail } from '@/api/modules/order.js';
import { online_order_points_bind } from '@/api/modules/review.js';
import OnlineOrderDetail from './components/OnlineOrderDetail.vue';
import PosOrderDetail from './components/PosOrderDetail.vue';
import { zoneDate } from '@/utils/time.js';
import { phoneFormat } from '@/utils/index';
import { get_available_coupon_list } from '@/api/modules/coupon.js';
import { point_user } from '@/api/modules/points.js';
import { useMainStore } from '@/store';
import { useSettingStore } from '@/store/setting';
import { showLoadingToast, closeToast } from 'vant';

export default {
    components: {
        ConfirmModal,
        Empty,
        OnlineOrderDetail,
        PosOrderDetail
    },
    data() {
        return {
            mobile: '',
            username: '',
            isEmpty: true,
            orderDetail: {},
            qrcodeType: null,
            orderId: null,
            merchantId: null,
            isSubmitting: false,
            type: 1,
            customerId: 0,
            posOrderDetail: {},
            availableCouponList: [],
            isUpload: false,
            totalPoints: 0
        };
    },
    computed: {
        merchantInfo() {
            return useMainStore().merchantInfo;
        },
        integralSettings() {
            return useSettingStore().integralSettings;
        },
        merchantDetail() {
            return this.merchantInfo.merchantDetail;
        },
        pointsBg() {
            return this.showPointsCardModule ? '#ffffff' : '#f5f5f8';
        },
        showPointsCardModule() {
            if (this.integralSettings.obtainType == 2) {
                return false;
            }
            if (!this.orderPoints) {
                return false;
            }
            if (this.type === 1) {
                return ![1, 7, 5].includes(this.orderDetail.payStatus) && this.orderDetail.orderStatus == 8;
            } else {
                return ![1, 2, 4].includes(this.posOrderDetail.orderInfo.paymentStatus);
            }
        },
        pointsAlreadyEarned() {
            if (this.type === 1) {
                return this.orderDetail.pointsBound || !!this.orderDetail.earnPoints;
            }
            return this.posOrderDetail.orderInfo?.pointsBound || !!this.posOrderDetail.orderInfo.memberCardNumber || !!Number(this.posOrderDetail.orderInfo?.memberCardId || 0);
        },
        orderPoints() {
            const earnNum = this.integralSettings.earnNum;
            if (this.type === 1) {
                if (!this.orderDetail?.pointsAmount) {
                    return 0;
                }
                if (!!this.orderDetail.earnPoints) {
                    return this.orderDetail.earnPoints;
                }
                return Math.floor(this.orderDetail.pointsAmount / earnNum);
            } else {
                if (!this.posOrderDetail.orderInfo?.pointsAmount) {
                    return 0;
                }
                return Math.floor((this.posOrderDetail.orderInfo.pointsAmount * 100) / earnNum);
            }
        },
        memberId() {
            const { posOrderDetail } = this;
            let mobile = this.type == 1 ? this.orderDetail?.mobile : posOrderDetail.orderInfo.memberCardNumber || posOrderDetail.orderInfo.customerMobile;
            const first3 = mobile.substring(0, 3);
            const last4 = mobile.substring(mobile.length - 4);
            return `(${first3}) ****${last4}`;
        },
        customerName() {
            if (this.type === 1) {
                return this.orderDetail.username || 'VIP member';
            } else {
                return this.posOrderDetail.orderInfo.customerName || 'VIP member';
            }
        },
        showPaymentTips() {
            if (this.type === 1) {
                const { orderDetail } = this;
                if ([7, 8].includes(orderDetail.orderStatus)) {
                    return false;
                }
                return [1, 7].includes(orderDetail.payStatus);
            }
            return [1, 2].includes(this.posOrderDetail.orderInfo.paymentStatus);
        },
        couponVisible() {
            return this.merchantInfo.couponUseType != 2;
        }
    },
    mounted() {
        const query = this.$route.query;
        this.qrcodeType = Number(query?.qrcodeType || 1);
        this.type = Number(query?.type || 1);
        this.customerId = query?.customerId || '';
        if (query?.merchantId && query?.orderId) {
            this.orderId = query.orderId;
            this.merchantId = query.merchantId;
            if (this.type === 2) {
                this.getOfflineOrderDetail();
            } else {
                this.getOnilieOrderInfo();
            }
        }
    },
    methods: {
        phoneFormat,
        getOnilieOrderInfo(callback) {
            let params = {
                merchantId: this.merchantId,
                orderId: this.orderId
            };
            get_order_detail(params).then(({ data }) => {
                if (data) {
                    this.showEmptyPage(data.createTime);
                    this.orderDetail = data;
                    if (!!data.earnPoints && this.showPointsCardModule) {
                        this.getPointUser(data.userId);
                        this.getAvailableCouponList(data.userId);
                    }
                    callback && callback(data);
                }
            });
        },
        showEmptyPage(createTime) {
            let nowTime = zoneDate().valueOf();
            if (nowTime - createTime > 24 * 60 * 60 * 1000) {
                this.isEmpty = true;
            } else {
                this.isEmpty = false;
            }
        },
        getOfflineOrderDetail(callback) {
            let params = {
                shopId: this.merchantId,
                orderId: this.orderId,
                customerId: this.customerId
            };
            offline_order_detail(params).then(({ data }) => {
                if (data) {
                    this.showEmptyPage(data.orderInfo.terminalCreatedAt);
                    this.posOrderDetail = data;
                    if (!this.isEmpty) {
                        if (data.orderInfo?.paymentStatus === 3 && [1, 3].includes(data.orderInfo.status) && !this.orderPoints) {
                            this.isUpload = true;
                            this.isEmpty = true;
                        } else {
                            if (Number(data.orderInfo.memberCardId) && this.showPointsCardModule) {
                                this.getPointUser(data.orderInfo.memberCardId);
                                this.getAvailableCouponList(data.orderInfo.memberCardId);
                            }
                        }
                    }
                    callback && callback(data);
                } else {
                    this.isUpload = true;
                }
            });
        },
        getAvailableCouponList(userId) {
            let params = {
                amount: 99999999,
                merchantId: this.merchantId,
                userId
            };
            get_available_coupon_list(params).then((res) => {
                if (res.code == '200') {
                    this.availableCouponList = res.data;
                } else {
                    this.$toast(res.msg);
                }
            });
        },
        getPointUser(userId) {
            if (!userId) {
                return;
            }
            let params = {
                merchantId: this.merchantId,
                userId
            };
            point_user(params).then((res) => {
                if (res.code == '200') {
                    this.totalPoints = res.data?.totalPoints || 0;
                } else {
                    this.$toast(res.msg);
                }
            });
        },
        goToReviewFun() {
            this.$router.push({
                path: `/review/home/index?mid=${this.merchantDetail.mid}&merchantId=${this.merchantId}&type=${this.type}`
            });
        },
        viewCouponDetails() {
            let userId = this.type === 2 ? this.posOrderDetail.orderInfo.memberCardId : this.orderDetail.userId;
            this.$router.push({
                path: `/review/coupons/index?userId=${userId}`
            });
        },
        nextBtn() {
            if (!this.mobile || !this.username) {
                this.$toast('Please fill in the required information first');
                return;
            }
            if (this.mobile && this.username) {
                const hasLetter = /[a-zA-Z]/.test(this.username);
                const isOnlyNumber = /^\d+$/.test(this.username.replace(/\s/g, ''));

                if (!hasLetter) {
                    this.$toast('The name must contain at least one letter.');
                    return;
                }

                if (isOnlyNumber) {
                    this.$toast('The name cannot contain only numbers.');
                    return;
                }
                this.$refs.confirmModal.visible = true;
            }
        },
        confirmBtn() {
            if (this.isSubmitting) {
                return;
            }

            this.isSubmitting = true;
            showLoadingToast({ message: this.$t('loading'), forbidClick: true, duration: 0 });

            let params = {
                merchantId: this.merchantDetail.merchantId,
                orderId: this.orderId,
                mobile: this.mobile,
                username: this.username,
                orderType: this.type
            };
            online_order_points_bind(params).then((res) => {
                if (res.code == '200') {
                    this.$refs.confirmModal.visible = false;
                    if (this.type === 2) {
                        this.getOfflineOrderDetail((detail) => {
                            if (Number(detail.orderInfo.memberCardId)) {
                                this.getPointUser(detail.orderInfo.memberCardId);
                                this.getAvailableCouponList(detail.orderInfo.memberCardId);
                            }
                            this.isSubmitting = false;
                            closeToast();
                        });
                    } else {
                        this.getOnilieOrderInfo((detail) => {
                            this.getAvailableCouponList(detail.userId);
                            this.getPointUser(detail.userId);
                            this.isSubmitting = false;
                            closeToast();
                        });
                    }

                    this.$toast('Successful！');
                } else {
                    this.$toast(res.msg);
                }
            });
        },
        handleInput(val) {
            this.mobile = val;
        },
        handleUsernameInput(e) {
            let value = e.target?.value || this.username || '';
            value = value.replace(/[^\u4e00-\u9fa5a-zA-Z0-9\s]/g, '');
            if (value.length > 30) {
                value = value.substring(0, 30);
            }
            this.$nextTick(() => {
                if (this.username !== value) {
                    this.username = value;
                }
            });
        }
    }
};
</script>

<style scoped lang="scss">
.points {
    width: 100%;
    min-height: 100vh;
    box-sizing: border-box;
    background-repeat: no-repeat;
    background-size: 100%;
    background-position: bottom;
    background-color: #ffffff;
    .content {
        width: 100%;
        background-color: #f5f5f8;
        padding-bottom: 50px;
    }
    .merchant {
        width: 100%;
        padding: 20px 20px 25px 20px;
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
    .order-title {
        font-size: 18px;
        font-weight: bold;
        padding-left: 20px;
        padding-right: 20px;
        box-sizing: border-box;
        .line {
            width: 100%;
            height: 1px;
            background-color: #b7b7b7;
            margin-top: 10px;
        }
    }

    .rewards-wrp {
        width: 100%;
        background-color: #ffffff;
        border-radius: 20px 20px 0 0;
        padding: 15px 20px 0 20px;
        box-sizing: border-box;
        position: relative;
        top: -15px;
        .title {
            font-size: 25px;
            font-weight: bold;
            text-align: center;
        }
        .mobile-input {
            width: 100%;
            box-sizing: border-box;
            border: 1px solid #d3d3d3;
            height: 60px;
            display: flex;
            align-items: center;
            border-radius: 10px;
            padding-left: 15px;
            color: #000000;
            padding-right: 15px;
            font-size: 16px;
        }
        .mobile-input::placeholder {
            font-size: 18px;
            color: #999999;
        }
        :deep(.p-mobile-input) {
            input::placeholder {
                color: #999999 !important;
                font-size: 18px !important;
            }
        }
        .next-btn {
            width: 100%;
            height: 50px;
            border-radius: 30px;
            background-color: #7469f4;
            font-size: 18px;
            color: #ffffff;
            display: flex;
            align-items: center;
            justify-content: center;
            margin-top: 20px;
            cursor: pointer;
        }
        .tips {
            color: #333333;
            font-size: 12px;
            text-align: center;
        }
    }

    .pts {
        color: #ff52a1;
        font-size: 15px;
        margin-left: 4px;
        margin-right: 4px;
        font-weight: bold;
    }
    .rebecca-wrp {
        width: 100%;
        background-color: #ffffff;
        border-radius: 20px 20px 0 0;
        padding: 15px 20px 10px 20px;
        box-sizing: border-box;
        position: relative;
        top: -15px;
        .title {
            font-size: 25px;
            font-weight: bold;
            text-align: center;
        }
        .tips {
            color: #333333;
            font-size: 14px;
            text-align: center;
        }
        .info-card {
            width: 100%;
            height: 117px;
            background-color: #7469f4;
            border-radius: 15px;
            margin-top: 20px;
            background-image: url('@/assets/review/card_star.png');
            background-size: 115px 115px;
            background-repeat: no-repeat;
            background-position: right;
            display: flex;
            flex-direction: column;
            justify-content: space-around;
            padding: 15px;
            box-sizing: border-box;
            .label {
                color: #ffffff;
                font-size: 14px;
                margin-right: 5px;
            }
            .value {
                font-size: 14px;
                font-weight: bold;
                color: #ffffff;
            }
            .details-btn {
                border: 1px solid #ffffff;
                border-radius: 22px;
                padding: 5px 7px;
                color: #ffffff;
                cursor: pointer;
            }
            .detail-wrp {
                display: flex;
                justify-content: space-between;
                align-items: center;
            }
        }
    }
    .review-wrp {
        width: 100%;
        min-height: 59px;
        position: relative;
        .card-bg {
            width: 100%;
        }
    }
    .review-btn {
        width: fit-content;
        padding: 9px 21px;
        color: #7469f4;
        font-size: 16px;
        font-weight: bold;
        border: 1px solid #7469f4;
        border-radius: 30px;
        white-space: nowrap;
        cursor: pointer;
    }
    .position-absolute {
        position: absolute;
        top: 0;
        left: 50%;
        right: 0;
        transform: translateX(-50%);
    }
    .mx-auto {
        margin: 0 auto;
    }
    .points-after-tips {
        font-size: 20px;
        font-weight: bold;
        padding-left: 10px;
        padding-right: 10px;
        text-align: center;
        margin-bottom: 20px;
    }
    .mt-10 {
        margin-top: 5px;
    }
    .mt-30 {
        margin-top: 15px;
    }
    .mt-40 {
        margin-top: 20px;
    }
    .mt-50 {
        margin-top: 25px;
    }
}
</style>
