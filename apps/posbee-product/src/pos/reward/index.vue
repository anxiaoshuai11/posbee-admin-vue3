<template>
    <div>
        <div class="reward-container">
            <HomeHeader :showLang="true" @changeLang="changeLang" @clickHeader="clickHeader" />
            <div v-if="hideAll" class="hide-all">
                <img :src="hideAllImg" class="hide-all-img" />
                <span class="hide-all-text">{{ $t('rewardsComingSoon') }}</span>
                <span class="hide-all-text">{{ $t('stayTurn') }}</span>
            </div>
            <div v-else class="reward-content-scroll">
                <div class="reward-content">
                    <div class="reward-content-point-outer reward-card-wrap" v-show="showCtrl.view1" ref="cardWrap">
                        <div class="reward-content-point-inner" :style="{ transform: `translate(-50%,-50%) scale(${cardScale})` }">
                            <img :src="pointGuestImg" class="reward-content-point-header" />
                            <div class="mt-10 reward-greeting-text">
                                <span class="reward-greeting-text-inner">{{ greetingText }}</span>
                            </div>
                            <div class="mt-10">
                                <span v-html="getFreeMemberships"></span>
                            </div>
                            <div class="each-point">
                                <div v-html="earnNum"></div>
                                <div v-if="showRedeemEnable">{{ reedeemNum }}</div>
                            </div>
                        </div>
                    </div>
                    <div class="view-menu-start" @click="viewMenuStart">
                        <span>{{ $t('viewMenuStart') }}</span>
                        <img :src="iconRightBlueImg" class="icon-right-blue" />
                    </div>
                    <div class="reward-content-meal" v-show="showCtrl.view2 && pointsList.length">
                        <div class="normal-title">
                            <div class="title-content">
                                <img :src="pointTitleImg" class="img" />
                                {{ $t('pointsRedeemable') }}
                            </div>
                            <span class="view-all" v-show="pointsList.length > 4" @click="openViewAllDrawer">{{ viewAllText }}</span>
                        </div>
                        <div class="points-scroll">
                            <div class="points-scroll-inner">
                                <div v-for="(item, index) in pointsList" :key="item.id || index" class="points-card">
                                    <div class="points-card-content">
                                        <img class="points-card-img" :src="item.image || defaultMealImg" @click="openMealDetail(item)" />
                                        <div class="points-card-name">{{ item.name }}</div>
                                        <div class="points-card-pts">{{ item.minPoint }}{{ item.pointLength > 1 ? '+' : '' }} {{ ptsLabel(item.minPoint) }}</div>
                                    </div>
                                    <div class="points-card-btn" :class="item.isDisAbled ? 'is-disabled' : ''" v-if="isLogin" @click="openMealDetail(item)">
                                        {{ formatBtnName(item) }}
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="points-card-login" v-if="!isLogin" v-html="loginToViewPoints" @click="toLogin"></div>
                    </div>
                    <!-- Coupons -->
                    <div class="reward-content-meal reward-content-coupons" v-show="couponList.length && showCtrl.view3 && (couponOoShowType == 1 || (couponOoShowType == 2 && isLogin))">
                        <div class="normal-title">
                            <div class="title-content">
                                <img :src="couponTitleImg" class="img" />
                                {{ $t('coupons') }}
                            </div>
                            <span class="view-all" v-show="couponList.length > 4" @click="openCouponDrawer">{{ couponViewAllText }}</span>
                        </div>
                        <div class="coupons-scroll">
                            <div class="coupons-scroll-inner">
                                <div v-for="(item, index) in couponList" :key="item.couponId || index" class="coupon-card">
                                    <div class="coupon-card-header">
                                        <div class="coupon-card-headline">{{ discountTypeText(item) }} {{ $t('off') }}</div>
                                        <div class="coupon-card-memberOnly" v-if="item.userType === 2">{{ $t('newMemberExclusive') }}</div>
                                    </div>
                                    <div class="coupon-card-bottom">
                                        <div class="coupon-card-desc">{{ item.code }} | {{ minMountText(item) }}.</div>
                                        <div v-if="item.endTime" class="coupon-card-validUntil">{{ $t('validUntil') }} {{ timeFormat(item.endTime) }}</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <!-- Current Promotion -->
                    <div class="reward-content-meal reward-content-promotion" v-show="showCtrl.view4 && promotionList.length">
                        <div class="normal-title">
                            <div class="title-content">
                                <img :src="promotionImg" class="img" />
                                {{ $t('currentPromotion') }}
                            </div>
                        </div>
                        <div class="promotion-list">
                            <div v-for="(item, index) in promotionList" :key="index" class="promotion-card" :style="{ background: item.bgColor, borderColor: item.borderColor }">
                                <div class="promotion-card-text">
                                    <span
                                        class="promotion-card-title"
                                        :class="{ 'promotion-title-single': item.type === 1 || item.type === 2, 'promotion-title-double': item.type === 3 }"
                                        :style="{ color: item.titleColor }"
                                    >
                                        {{ item.title }}
                                    </span>
                                    <span v-if="item.subtitle" class="promotion-card-subtitle" :style="{ color: item.subtitleColor }">{{ item.subtitle }}</span>
                                </div>
                                <img class="promotion-card-icon" :src="item.icon" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <!-- View All Drawer -->
        <div class="drawer-mask" v-if="viewAllDrawerVisible" @click="closeViewAllDrawer"></div>
        <transition name="slide-up">
            <div class="view-all-drawer" v-if="viewAllDrawerVisible">
                <div class="view-all-drawer-header">
                    <div class="view-all-drawer-title">
                        <img :src="pointTitleImg" class="view-all-drawer-icon" />
                        <span>{{ $t('pointsRedeemable') }}</span>
                    </div>
                    <img class="view-all-drawer-close" :src="imageCloseImg" @click="closeViewAllDrawer" />
                </div>
                <div class="view-all-drawer-body">
                    <div class="view-all-drawer-grid">
                        <div v-for="(item, index) in pointsList" :key="item.id || index" class="view-all-drawer-card">
                            <div class="points-card">
                                <div class="points-card-content">
                                    <img class="points-card-img" :src="item.image || defaultMealImg" @click="openMealDetailFromDrawer(item)" />
                                    <div class="points-card-name">{{ item.name }}</div>
                                    <div class="points-card-pts">{{ item.minPoint }}{{ item.pointLength > 1 ? '+' : '' }} {{ ptsLabel(item.minPoint) }}</div>
                                </div>
                                <div class="points-card-btn" :class="item.isDisAbled ? 'is-disabled' : ''" v-if="isLogin" @click="openMealDetailFromDrawer(item)">
                                    {{ formatBtnName(item) }}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </transition>
        <!-- Coupon Drawer -->
        <div class="drawer-mask" v-if="couponDrawerVisible" @click="closeCouponDrawer"></div>
        <transition name="slide-up">
            <div class="view-all-drawer coupon-drawer" v-if="couponDrawerVisible">
                <div class="view-all-drawer-header">
                    <div class="view-all-drawer-title">
                        <img :src="couponTitleImg" class="view-all-drawer-icon" />
                        <span>{{ $t('coupons') }}</span>
                    </div>
                    <img class="view-all-drawer-close" :src="imageCloseImg" @click="closeCouponDrawer" />
                </div>
                <div class="view-all-drawer-body">
                    <div class="coupon-drawer-grid">
                        <div v-for="(item, index) in couponList" :key="item.couponId || index" class="coupon-drawer-card">
                            <div class="coupon-card">
                                <div class="coupon-card-header">
                                    <div class="coupon-card-headline">{{ discountTypeText(item) }} OFF</div>
                                    <div class="coupon-card-memberOnly" v-if="item.userType === 2">{{ $t('newMemberExclusive') }}</div>
                                </div>
                                <div class="coupon-card-bottom">
                                    <div class="coupon-card-desc">{{ item.code }} | {{ minMountText(item) }}.</div>
                                    <div v-if="item.endTime" class="coupon-card-validUntil">{{ $t('validUntil') }} {{ timeFormat(item.endTime) }}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </transition>
        <!-- Meal Detail Drawer -->
        <div class="drawer-mask" v-if="mealDetailVisible" @click="closeMealDetail"></div>
        <transition name="slide-up">
            <div class="meal-detail-popup" v-if="mealDetailVisible">
                <img class="close-icon" v-if="mealData.pic" :src="imageCloseImg" @click="closeMealDetail" />
                <MealDetail v-if="mealData.data" :propsShowFooter="isLogin" @closeCart="closeMealDetail" paddingBottom="345px" type="cart" :cartData="mealData" />
            </div>
        </transition>
    </div>
</template>

<script>
import HomeHeader from '@/pos/home/components/HomeHeaders.vue';
import MealDetail from '@/pos/mealDetail/index.vue';
import { formatNumber } from '@/utils/index.js';
import { intlDateTimeFormat } from '@/utils/time.js';
import { getOnlineAvailableList } from '@/api/modules/order';
import { get_marketing_activity_list } from '@/api/modules/points';
import { get_address_list } from '@/api/modules/address.js';
import { onlineOrderDistanceCheck } from '@/api/modules/address.js';
import { showLoadingToast, closeToast } from 'vant';
import { useMainStore } from '@/store';
import { useMerchaStore } from '@/store/mercha';
import { useLanguageStore } from '@/store/language';
import { useCouponStore } from '@/store/coupon';
import { useAddressStore } from '@/store/address';

import hideAllImg from '@/assets/images/reward/hide_all.svg';
import pointGuestImg from '@/assets/images/reward/point_guest.svg';
import pointTitleImg from '@/assets/images/reward/point_title.svg';
import couponTitleImg from '@/assets/images/reward/coupon_title.svg';
import promotionImg from '@/assets/images/reward/promotion.svg';
import imageCloseImg from '@/assets/images/common/image_close.svg';
import iconRightBlueImg from '@/assets/images/common/icon_right_blue.png';
import defaultMealImg from '@/assets/images/common/default_meal.svg';
import sendIcon from '@/assets/images/reward/send.svg';
import happyHourIcon from '@/assets/images/reward/happy_hour.svg';
import bogoIcon from '@/assets/images/reward/bogo.svg';

const CARD_DESIGN_WIDTH = 710;

export default {
    name: 'reward',
    components: {
        HomeHeader,
        MealDetail
    },
    computed: {
        merchantInfo() { return useMainStore().merchantInfo; },
        integralSettings() { return useMainStore().integralSettings; },
        userInfo() { return useMainStore().userInfo; },
        rewardSettings() { return useMainStore().rewardSettings; },
        isLogin() { return useMainStore().isLogin; },
        couponList() { return useCouponStore().couponList; },
        couponInfo() { return useCouponStore().couponInfo; },
        deliveryAddress() { return useAddressStore().deliveryAddress; },
        orderMode() { return useMainStore().orderMode; },
        lang() { return useLanguageStore().lang; },
        usableCart() { return useMainStore().usableCart; },

        viewAllText() {
            const t = this.$t('viewAll');
            return t.replace('N', this.pointsList.length);
        },
        couponViewAllText() {
            const t = this.$t('viewAll');
            return t.replace('N', this.couponList.length);
        },
        earnNum() {
            if (!this.integralSettings?.earnNum || !this.integralSettings?.orderObtainEnable || !this.integralSettings?.pointsEnable) {
                return;
            }
            const target =
                formatNumber(100 / this.integralSettings?.earnNum) +
                this.$t('pts', { needDouble: formatNumber(100 / this.integralSettings?.earnNum) != 1 && 100 / this.integralSettings?.earnNum > 0 ? 's' : '' });
            return this.langReplace(this.$t('pointsEarningRate'), [{ point: target, changeColor: true, gradient: 'linear-gradient(to bottom right, #F9B8FF, #FEF875)' }]);
        },
        reedeemNum() {
            return this.$t('pointsRedemptionRate', {
                point: this.integralSettings?.redeemNum,
                needDouble: formatNumber(this.integralSettings?.redeemNum) != 1 && this.integralSettings?.redeemNum > 0 ? 's' : ''
            });
        },
        discountTypeText() {
            return (item) => (item.discountType === 1 ? `$${this.yuanPrice(item.discountAmount)}` : `${this.pointsPrice(item.discountPercent)}%`);
        },
        minMountText() {
            return (item) => (item.purchaseType === 1 ? this.$t('noMinConsumption') : this.$t('minOrderPrice', { xxx: this.yuanPrice(item.minAmount) }));
        },
        showCtrl() {
            return this.rewardSettings;
        },
        greetingText() {
            if (!this.userInfo?.id) {
                return this.$t('guestGreeting');
            }
            const first = (this.userInfo.firstName || '').trim();
            const last = (this.userInfo.lastName || '').trim();
            const displayName = [first, last].filter(Boolean).join(' ').trim();
            if (!displayName || /^[\d\s]+$/.test(displayName)) {
                return this.$t('vipGreeting');
            }
            return this.$t('memberGreeting', { userName: displayName });
        },
        getFreeMemberships() {
            if (!this.userInfo?.id) {
                return this.$t('getFreeMemberships');
            }
            let str = this.userInfo.totalPoints + ' ' + this.$t('pts', { needDouble: this.userInfo.totalPoints != 1 && this.userInfo.totalPoints > 0 ? 's' : '' });
            return this.langReplace(this.$t('youHave'), [{ point: str, changeColor: true, gradient: 'linear-gradient(to bottom right, #F9B8FF, #FEF875)', changeSize: true, size: '40px' }]);
        },
        showRedeemEnable() {
            return this.integralSettings?.redeemEnable && this.integralSettings?.redeemNum;
        },
        couponOoShowType() {
            return this.merchantInfo?.couponOoShowType;
        },
        loginToViewPoints() {
            const str = this.$t('loginToViewPoints');
            let res = str.replace(/\{(.*?)\}/g, '<span style="color: #7469F4;cursor: pointer;">$1</span>');
            return res;
        },
        hideAll() {
            return !this.showCtrl.view1 && !(this.showCtrl.view2 && this.pointsList.length) && !(this.showCtrl.view3 && this.couponList.length) && !(this.showCtrl.view4 && this.promotionList.length);
        }
    },
    data() {
        return {
            cardScale: 1,
            pointsList: [],
            mealData: {
                data: null,
                pic: '',
                type: 'points'
            },
            hideAllImg,
            pointGuestImg,
            pointTitleImg,
            couponTitleImg,
            promotionImg,
            imageCloseImg,
            iconRightBlueImg,
            defaultMealImg,
            promotionListTemp: [
                {
                    title: 'Spend $40',
                    subtitle: 'Get Your Free Dessert!',
                    icon: sendIcon,
                    bgColor: '#FFECF5',
                    borderColor: '#FFCCE4',
                    titleColor: '#F265A6',
                    subtitleColor: '#F265A6',
                    type: 1
                },
                {
                    title: 'Happy Hour!',
                    subtitle: '20% OFF for members',
                    icon: happyHourIcon,
                    bgColor: '#FFE2E0',
                    borderColor: '#FFCBC8',
                    titleColor: '#F55A56',
                    subtitleColor: '#F55A56',
                    type: 2
                },
                {
                    title: 'BOGO for all drinks!',
                    subtitle: '',
                    icon: bogoIcon,
                    bgColor: '#CCFAE3',
                    borderColor: '#AFEBD5',
                    titleColor: '#00AA6E',
                    subtitleColor: '#00AA6E',
                    type: 3
                }
            ],
            promotionList: [],
            addressList: [],
            viewAllDrawerVisible: false,
            couponDrawerVisible: false,
            mealDetailVisible: false
        };
    },
    mounted() {
        this.updateCardScale();
        this.getPointsList();
        if (this.userInfo.id) {
            this.getUsabledCoupon({ total: 0, userId: this.userInfo.id });
            this.getAddressList();
        }
        this.getMarketingActivityList();
        window.addEventListener('resize', this.updateCardScale);
    },
    watch: {
        rewardSettings: {
            handler(newVal) {
                if (!newVal.main) {
                    this.$router.replace('/pos/home/home');
                }
                if (newVal && newVal.view1) {
                    this.$nextTick(() => this.updateCardScale());
                }
            }
        }
    },
    beforeUnmount() {
        window.removeEventListener('resize', this.updateCardScale);
    },
    methods: {
        getUsabledCoupon(params) {
            return useCouponStore().getUsabledCoupon(params);
        },
        setDeliveryAddress(addr) {
            return useAddressStore().setDeliveryAddress(addr);
        },
        changeLang() {
            this.getMarketingActivityList();
        },
        getMarketingActivityList() {
            const params = {
                merchantId: this.merchantInfo.merchantId,
                userId: null
            };
            get_marketing_activity_list(params).then((res) => {
                const array = [],
                    langTarget = {
                        en: 'enName',
                        'zh-hans': 'zhName',
                        es: 'esName'
                    };
                res.data.map((item) => {
                    const promotion = this.promotionListTemp.find((p) => p.type === item.activityType);
                    item.title = item[langTarget[this.lang]] ? item[langTarget[this.lang]] : item.enName;

                    switch (item.activityType) {
                        case 1: {
                            let min = Math.min(...item.minimumSpendAmountList);
                            item.subtitle = this.$t('spendGetFree', { xxx: this.yuanPrice(min) });
                            break;
                        }
                        case 2:
                            if (item.discountRate) {
                                let discount = 100 - Number(item.discountRate);
                                if (discount >= 1 && discount < 10) {
                                    item.discountRateZh = '0.' + discount;
                                } else if (discount % 10 === 0) {
                                    item.discountRateZh = discount / 10;
                                } else {
                                    item.discountRateZh = (discount / 10).toFixed(1);
                                }
                            } else {
                                item.discountRateZh = '';
                            }
                            item.subtitle = this.$t('mealOff', { xxx: this.lang == 'zh-hans' ? item.discountRateZh : item.discountRate });
                            break;
                        case 3:
                            break;
                    }
                    if (promotion) {
                        array.push({
                            ...promotion,
                            ...item
                        });
                    }
                });
                this.promotionList = array;
            });
        },
        updateCardScale() {
            this.$nextTick(() => {
                const el = this.$refs.cardWrap;
                if (el) {
                    const rect = el.getBoundingClientRect();
                    if (rect.width) {
                        this.cardScale = rect.width / CARD_DESIGN_WIDTH;
                    }
                }
            });
        },
        getPointsList() {
            const params = {
                channelOrderingId: 3,
                merchantId: this.merchantInfo.merchantId,
                menuId: 0,
                sortType: 1
            };
            getOnlineAvailableList(params).then((res) => {
                if (res?.code === '200' && Array.isArray(res.data)) {
                    this.pointsList = res.data.map((item) => {
                        const specs = item.mealSpecificationVOList || [];
                        const points = specs.map((s) => s.point).filter((p) => p != null);
                        const minPoint = points.length ? Math.min(...points) : 0;
                        return {
                            ...item,
                            name: item.mealName,
                            id: item.mealId,
                            minPoint,
                            pointLength: points.length
                        };
                    });
                }
            });
        },
        openMealDetail(item) {
            this.mealData = {
                data: item,
                pic: item.image,
                type: 'points'
            };
            this.mealDetailVisible = true;
        },
        closeMealDetail() {
            this.mealDetailVisible = false;
        },
        openViewAllDrawer() {
            this.viewAllDrawerVisible = true;
        },
        closeViewAllDrawer() {
            this.viewAllDrawerVisible = false;
        },
        openMealDetailFromDrawer(item) {
            this.closeViewAllDrawer();
            this.$nextTick(() => {
                this.openMealDetail(item);
            });
        },
        openCouponDrawer() {
            this.couponDrawerVisible = true;
        },
        closeCouponDrawer() {
            this.couponDrawerVisible = false;
        },
        timeFormat(timestamp) {
            if (this.lang === 'zh-hans') {
                return intlDateTimeFormat({ timestamp, format: 'YYYY年MM月DD日' });
            }
            return intlDateTimeFormat({ timestamp, format: 'DD MMM,YYYY' });
        },
        toLogin() {
            this.$router.push('/pos/login/index');
        },
        ptsLabel(points) {
            return this.$t('pts', { needDouble: points != 1 && points > 0 ? 's' : '' });
        },
        clickHeader() {
            this.closeViewAllDrawer();
            this.closeCouponDrawer();
        },
        formatBtnName(item) {
            if (item.mealStatus == 7) {
                item.isDisAbled = true;
                return this.$t('newNotAvailable');
            } else if (item.mealStatus == 5) {
                item.isDisAbled = true;
                return this.$t('outOfStock');
            } else {
                const filteredSpecs = (item.mealSpecificationVOList || []).filter((spec) => spec.point != null);
                const minPoint = filteredSpecs.length > 0 ? Math.min(...filteredSpecs.map((spec) => spec.point)) : null;
                if (this.userInfo.totalPoints < minPoint) {
                    item.isDisAbled = true;
                    return this.$t('newNotEnoughPoint');
                } else {
                    item.isDisAbled = false;
                    return this.$t('addToCart');
                }
            }
        },
        viewMenuStart() {
            let url = '';
            if (this.merchantInfo.diningStyleVO?.pickupEnable) {
                url = '/pos/order/index?channelOrderingId=3';
                this.$router.push(url);
            } else if (this.merchantInfo.diningStyleVO?.driveThruEnable) {
                url = '/pos/order/index?channelOrderingId=4';
                this.$router.push(url);
            } else if (this.merchantInfo.diningStyleVO?.deliveryEnable) {
                const target = this.addressList.find((item) => item.isDefault);
                if (this.deliveryAddress && this.deliveryAddress.mapTitle) {
                    this.$router.push('/pos/order/index?channelOrderingId=2');
                    return;
                }
                if (!this.addressList.length) {
                    this.$router.push('/pos/address/index?select=2');
                } else if (target) {
                    this.clickAddres(target);
                } else {
                    this.clickAddres(this.addressList[0]);
                }
            }
        },
        async getAddressList() {
            try {
                const res = await get_address_list();
                this.addressList = res.data;
            } catch (e) {
                console.log('获取地址列表失败');
            }
        },
        async clickAddres(e) {
            let userAddr = e.mapDetail;
            if (await this.getonlineOrderDistanceCheck(userAddr)) {
                this.$router.push('/pos/address/index?select=2&showToast=true');
                return;
            }
            this.setDeliveryAddress(e);
            this.$router.replace({
                path: '/pos/order/index',
                query: {
                    channelOrderingId: 2
                }
            });
        },
        getonlineOrderDistanceCheck(userAddr) {
            return new Promise(async (resolve) => {
                try {
                    const data = {
                        merchantId: this.merchantInfo.merchantId,
                        userAddr
                    };
                    showLoadingToast({ message: this.$t('loading'), forbidClick: true, duration: 0 });
                    const res = await onlineOrderDistanceCheck(data);
                    if (res.code == 500) {
                        resolve(true);
                    }
                    closeToast();
                    resolve(false);
                } catch {
                    closeToast();
                    resolve(false);
                }
            });
        }
    }
};
</script>

<style lang="scss" scoped>
.reward-container {
    width: 100%;
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    background-color: #f5f5f8;
    padding: 10px;
    box-sizing: border-box;
    padding-bottom: calc(#{$tab-bar-height} + 10px);
}

.reward-content-scroll {
    width: 100%;
    flex: 1;
    min-height: 0;
    box-sizing: border-box;
    overflow-y: auto;
}

.reward-content {
    width: 100%;
    padding: 10px;
    padding-bottom: 20px;
    box-sizing: border-box;
    margin-top: 46px;
}

.reward-content-point-outer {
    width: 100%;
    aspect-ratio: 750 / 432;
    position: relative;
    overflow: hidden;
}

.reward-content-point-inner {
    position: absolute;
    left: 50%;
    top: 50%;
    width: 710px;
    height: 432px;
    transform-origin: center center;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 30px 135px;
    box-sizing: border-box;
    color: #ffffff;
    font-size: 36px;
    background-image: url('@/assets/images/reward/point_bg.svg');
    background-size: 100% 100%;
    background-position: center;
    background-origin: padding-box;
    border-radius: 23px;
    text-align: center;
    font-weight: 600;
}

.reward-content-point-header {
    width: 132px;
    height: 132px;
}

.reward-greeting-text {
    width: 100%;
    min-width: 0;
}

.reward-greeting-text-inner {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.each-point {
    margin-top: 4px;
    font-size: 23px;
    font-weight: 300;
}

.reward-content-meal {
    width: 100%;
    flex: 1;
    min-height: 155px;
    margin-top: 15px;
    background-color: #ffffff;
    border-radius: 10px;
    padding: 10px;
    box-sizing: border-box;
}

.reward-content-promotion {
    margin-top: 12px;
}

.promotion-list {
    margin-top: 10px;
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.promotion-card {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 14px 12px;
    border-radius: 10px;
    border: 1px solid;
    box-sizing: border-box;
}

.promotion-card-text {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
}

.promotion-card-title {
    font-size: 15px;
    font-weight: 600;
    line-height: 1.3;
}

.promotion-title-single {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.promotion-title-double {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    text-overflow: ellipsis;
}

.promotion-card-subtitle {
    font-size: 13px;
    font-weight: 500;
    line-height: 1.3;
    opacity: 0.95;
}

.promotion-card-icon {
    width: 40px;
    height: 40px;
    flex-shrink: 0;
    margin-left: 12px;
    object-fit: contain;
}

.reward-content-coupons {
    margin-top: 12px;
}

.coupons-scroll {
    width: 100%;
    margin-top: 10px;
    white-space: nowrap;
    overflow-x: auto;
}

.coupons-scroll-inner {
    display: inline-flex;
    padding-bottom: 5px;
}

.coupon-card {
    flex-shrink: 0;
    width: 305px;
    margin-right: 10px;
    padding: 12px;
    background: #fdf2e2;
    border-radius: 10px;
    box-shadow: 0 1px 6px rgba(0, 0, 0, 0.06);
    box-sizing: border-box;
    min-height: 90px;

    &:last-child {
        margin-right: 10px;
    }
}

.coupon-card-header {
    display: flex;
    align-items: center;
    margin-bottom: 6px;
}

.coupon-card-headline {
    font-size: 16px;
    font-weight: 600;
    color: #333;
    line-height: 1.2;
}

.coupon-card-memberOnly {
    margin-left: 4px;
    font-size: 11px;
    padding: 1px 6px;
    border-radius: 2px;
    background: rgba(195, 140, 70, 0.15);
    color: #c38c46;
}

.coupon-card-bottom {
    display: flex;
    flex-direction: column;
    gap: 3px;
    font-size: 12px;
    color: #666;
    line-height: 1.4;
    word-wrap: break-word;
    overflow-wrap: break-word;
    word-break: break-word;
    min-width: 0;

    .coupon-card-desc {
        white-space: normal;
        word-break: break-all;
        overflow-wrap: break-word;
        min-width: 0;
    }

    .coupon-card-validUntil {
        flex-shrink: 0;
    }
}

.points-card-login {
    margin-top: 15px;
    font-size: 14px;
    color: #333333;
    text-align: center;
    padding: 5px 15px;
    background-color: #f6f2ff;
    border: 1px solid #e8e4ff;
    width: fit-content;
    margin: 15px auto;
    border-radius: 35px;
    cursor: pointer;
}

.points-scroll {
    width: 100%;
    margin-top: 10px;
    white-space: nowrap;
    overflow-x: auto;
}

.points-scroll-inner {
    display: inline-flex;
    padding-bottom: 5px;
}

.points-card {
    display: inline-flex;
    flex-direction: column;
    align-items: center;
    width: 130px;
    min-width: 130px;
    margin-right: 10px;
    background: #fff;
    border-radius: 10px;
    box-sizing: border-box;

    &:last-child {
        margin-right: 10px;
    }
}

.points-card-img {
    width: 70px;
    height: 70px;
    border-radius: 10px;
    object-fit: cover;
    cursor: pointer;
}

.points-card-content {
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 100%;
    height: 142px;
    padding: 10px 18px;
    box-sizing: border-box;
    border: 1px solid #dcdcdc;
    border-radius: 12px;
}

.points-card-name {
    margin-top: 8px;
    font-size: 14px;
    font-weight: 500;
    color: #333;
    text-align: center;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    width: 100%;
}

.points-card-pts {
    margin-top: 4px;
    font-size: 13px;
    font-weight: 600;
    color: #e91e8c;
}

.points-card-btn {
    margin-top: 7px;
    width: 100%;
    min-height: 32px;
    padding: 6px 9px;
    box-sizing: border-box;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 12px;
    font-weight: 500;
    color: #fff;
    background: #7469f4;
    border-radius: 16px;
    cursor: pointer;
}

.drawer-mask {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.4);
    z-index: 1000;
}

.meal-detail-popup {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    background: #fff;
    border-radius: 12px 12px 0 0;
    min-height: 60vh;
    height: 80vh;
    max-width: 750px;
    margin: 0 auto;
    z-index: 1001;
}

.close-icon {
    position: absolute;
    top: 12px;
    right: 12px;
    width: 24px;
    height: 24px;
    z-index: 10;
    cursor: pointer;
}

.view-all-drawer {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    width: 100%;
    max-width: 750px;
    height: 70vh;
    max-height: 70vh;
    margin: 0 auto;
    background: #fff;
    border-radius: 12px 12px 0 0;
    box-shadow: 0 -2px 12px rgba(0, 0, 0, 0.08);
    display: flex;
    flex-direction: column;
    overflow: hidden;
    z-index: 1001;
}

.view-all-drawer-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 14px 16px;
    border-bottom: 1px solid #f0f0f0;
    flex-shrink: 0;
}

.view-all-drawer-title {
    display: flex;
    align-items: center;
    font-size: 17px;
    font-weight: bold;
    color: #333;
}

.view-all-drawer-icon {
    width: 20px;
    height: 20px;
    margin-right: 6px;
}

.view-all-drawer-close {
    width: 20px;
    height: 20px;
    padding: 4px;
    opacity: 0.7;
    cursor: pointer;
}

.view-all-drawer-body {
    flex: 1;
    min-height: 0;
    height: calc(70vh - 60px);
    padding: 12px;
    box-sizing: border-box;
    -webkit-overflow-scrolling: touch;
    overflow-y: auto;
}

.view-all-drawer-grid {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    padding-bottom: 12px;
    justify-content: space-between;
    margin: 0 25px;
}

.view-all-drawer-card {
    width: 130px;
}

.view-all-drawer-grid .points-card {
    margin-right: 0;
}

.coupon-drawer-grid {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    padding-bottom: 12px;
}

.coupon-drawer-card {
    width: 100%;
    min-height: 90px;

    .coupon-card {
        margin-right: 0;
        width: 100%;
    }
}

.title-content {
    display: flex;
    align-items: center;
}

.normal-title {
    color: #333333;
    font-size: 16px;
    font-weight: bold;
    display: flex;
    align-items: center;
    justify-content: space-between;

    .img {
        width: 18px;
        height: 18px;
        margin-right: 6px;
    }

    .view-all {
        color: #7469f4;
        font-size: 12px;
        font-weight: bold;
        cursor: pointer;
    }
}

.mt-10 {
    margin-top: 10px;
}

.hide-all {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    font-size: 18px;
    text-align: center;
}

.hide-all-img {
    width: 200px;
    margin-bottom: 20px;
}

.hide-all-text {
    color: #999;
    font-size: 16px;
    line-height: 1.6;
}

.is-disabled {
    background-color: #e1e1e4;
    color: #666666;
}

.view-menu-start {
    width: 100%;
    background-color: #f6f2ff;
    border: 1px solid #a198ff;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 10px;
    box-sizing: border-box;
    border-radius: 35px;
    color: #7469f4;
    font-size: 16px;
    cursor: pointer;
    margin-top: 15px;
}

.icon-right-blue {
    width: 18px;
    height: 18px;
    margin-left: 5px;
}

.slide-up-enter-active,
.slide-up-leave-active {
    transition: transform 0.3s ease;
}

.slide-up-enter-from,
.slide-up-leave-to {
    transform: translateY(100%);
}
</style>
