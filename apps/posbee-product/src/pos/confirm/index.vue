<template>
    <div class="confirm">
        <NavBar :title="title"></NavBar>
        <div class="confirm--content">
            <!--  && !isLogin -->
            <CunponToast
                v-if="couponList.length && couponVisible"
                class="cunponClass"
                :couponList="couponList"
                :calculate-cart="calculateCart"
                @click="openCouponModalFun"
            ></CunponToast>
            <Login ref="Login" v-model:user="user" :deliveryAddress="deliveryAddress" :orderMode="orderMode"></Login>
            <div class="card" v-if="paymentMethod">
                <Payment @selected="setPayment" ref="payment" />
            </div>
            <div class="confirm--content--mealWrp mag-12">
                <!-- <MealChoiceButton @click="toRepast" /> -->
                <!-- <div class="confirm--content--mealWrp--titleWrp">
                    <span class="title">{{ predictText }}</span>
                    <a href="javascript:void(0);" aria-label="button" class="wrapper" >
                        <span class="time">{{ estimatesTime }}</span>
                        <img v-if="+merchantInfo.orderAheadEnable" class="image" src="@/assets/images/common/icon_next_black.png" alt="next icon" />
                    </a>
                </div> -->
                <!--     提前点餐LH菜单售卖时间提示   -->
                <div class="confirm--content--cart">
                    <div class="confirm--content--cart--header">
                        <div class="title">{{ $t('orderSummary') }}</div>
                        <!-- <AddMealButton @click="orderAdd('continue')"></AddMealButton> -->
                        <div class="btn" @click="orderAdd('continue')">{{ $t('continueToAdd') }}</div>
                    </div>
                    <div class="points-box" v-if="isLogin && showPoint && havePointMeal && !orderInfo.pointRedeem">
                        <div class="points-box-item">
                            <div class="points-box-item-title">
                                {{ $t('pointAccount') }}:
                                <span class="points-box-item-title-points">{{ availablePoints }}</span>
                            </div>
                            <div class="points-box-item-btn">
                                <span class="points-box-item-btn-text">{{ $t('enablePtsRedemption') }}</span>
                                <van-switch v-model="newIsPointsSwitch" size="22px" active-color="#7469F4" inactive-color="#CDCDCD" />
                            </div>
                        </div>
                    </div>
                    <Notifier v-if="nonSaleTimeMenuList.length > 0" @click="openNonSaleTimeModal" />
                    <van-swipe-cell
                        v-for="(item, index) in usableCart"
                        :key="item.mealId + '-' + (item.specifications ? item.specifications.id : 'default') + '-' + item.addTime + '-' + item.paymentCurrency"
                        :class="['cart-swipe-cell', { lastItem: index === usableCart.length - 1 }]"
                    >
                        <ShopItem
                            :show="show"
                            :cartItem="item"
                            :needless="merchantInfo.itemNoteEnable"
                            @numberChange="numberChange"
                            :showLiner="index !== usableCart.length - 1"
                            @minusClick="minusClick"
                            @remarkBtn="clickMealRemark"
                            @toDetail="toDetail(item)"
                            @delete="clickDelete"
                            @checkout="calculateCart"
                            @showToast="showToastFun"
                        />
                        <template #right>
                            <van-button
                                type="danger"
                                native-type="button"
                                class="cart-swipe-delete"
                                @click="clickDelete({ show: true, cartItem: item })"
                            >
                                {{ $t('delete') }}
                            </van-button>
                        </template>
                    </van-swipe-cell>
                    <!-- 推荐菜 upsell-->
                    <div class="confirm--content--cart--upsell" v-show="recommendMealLength > 0 && upsellSwitch.ooEnable && upsellSwitch.ooOnCheckout && upsellSwitch.enable">
                        <div class="title">{{ $t('specialSuggestion') }}</div>
                        <Upsell ref="Upsell" type="row" @getReconmmendMealLength="recommendMealLength = $event" @confirmUpsell="calculateCart" />
                    </div>
                    <!-- <ShopItem></ShopItem> -->
                </div>
            </div>

            <div class="card" v-if="isShowTip">
                <TipItem ref="TipItem" v-model:tipAmount="orderInfo.tipAmount" :tipSettings="money.tipSettings" @setTipPercent="setTipPercent" @setTipAmount="setTipAmount"></TipItem>
            </div>

            <div class="card" v-if="showIntegral">
                <IntegralShow
                    :deductibleAmount="orderInfo.deductibleAmount"
                    :useablePoints="money.usablePoint"
                    :minPoints="money.minPoints"
                    @onIntegralClick="handleIntegralClick"
                    @confirmIntegral="confirmIntegral"
                    :pointRedeem="orderInfo.pointRedeem"
                />
            </div>

            <div class="card" v-if="couponList.length">
                <!-- 验证优惠券 -->
                <Cunpon ref="couponRef" :money="money" v-model:status="validCouponStatus" :IntegralSP="integralSettings" @openCouponModal="$refs['CunponModal'].visible = true"></Cunpon>
            </div>
            <Subtotal class="card" :totalPrice="money.subTotal" :money="money" :orderInfo="orderInfo" :tipPercent="orderInfo.tipPercent" :hasCunpon="false"></Subtotal>

            <div class="card" v-if="orderNoteEnable">
                <Other
                    :orderNoteEnable="orderNoteEnable"
                    :IntegralSP="integralSettings"
                    :note="orderInfo.note"
                    :totaoPri="money.mealAndModifierAmount"
                    :pointRedeem="orderInfo.pointRedeem"
                    :deductibleAmount="orderInfo.deductibleAmount"
                    :useablePoints="money.usablePoint"
                    @clickNote="clickNote"
                    @confirmIntegral="confirmIntegral"
                    @onIntegralClick="handleIntegralClick"
                ></Other>
            </div>
            <div class="safe">
                <Safe />
            </div>

            <div class="formTast" v-if="money.discount || money.earnPoints">
                <div class="money" v-if="money.discount" v-html="langReplaceColor($t('discountToast'), ['$' + discount])"></div>
                <div
                    class="point"
                    v-if="money.earnPoints"
                    v-html="$t('getpointsToast', {point: earnPointsHtml(money)})"
                ></div>
            </div>
            <ShopFooter bottom="62" :totalPrice="money.subTotal" :isDisabled="!paymentMethod" @submit="toPayFun">{{ $t('goToPayment') }}</ShopFooter>
        </div>
        <!-- 备注 -->
        <RemarkModal :text="orderInfo.note" :quickTabList="quickTabsList" ref="RemarkModal" @BtnFun="updateNote"></RemarkModal>
        <ToolTipModal ref="riseModal">
            {{ $t('orderTotalBelowMinimum') }}${{ deliverySetting && deliverySetting.minOrderAmount ? divide100(deliverySetting.minOrderAmount) : numberFilter('00') }}
        </ToolTipModal>
        <!-- 单品备注弹框 -->
        <RemarkModal :text="mealRemark.note" :quickTabList="quickTabsList" ref="oneRemarkModal" @BtnFun="setOneRemarkModal"></RemarkModal>
        <!-- 删除餐品对话框 -->
        <DialogDodal ref="DialogDodal" :confirmBtnText="$t('confirm')" :cancelBtnText="$t('cancel')" @confirm="removeMeal" @close="show = false">
            {{ $t('confirmDeleteDish') }}
        </DialogDodal>
        <!-- 餐品信息发生变动弹框 -->
        <ChangeModal ref="ChangeModal" />
        <!--  餐品不在可售时间弹框  -->
        <NonSaleTimeModal ref="NonSaleTimeModal" :list="nonSaleTimeMenuList"></NonSaleTimeModal>
        <!-- 预计时间超出弹框 -->
        <CartModal ref="CartModal" @confirm="CartModal"></CartModal>
        <ToolTipModal ref="ToolTipModal" @confirm="orderAdd">{{ $t('addDish') }}</ToolTipModal>
        <LoginModal ref="LoginModal" @comfirm="toLoginPage" @cancel="guestShopping" @close="toTop"></LoginModal>
        <!-- 登录信息超时弹窗 -->
        <LoginTimeoutModal />
        <!-- 休息中弹框 -->
        <RestingPopup v-model:show="restingPopupShow"></RestingPopup>
        <!-- Banner弹窗 -->
        <BannerModal ref="BannerModal" />
        <!-- 优惠券弹窗 -->
        <CunponModal
            ref="CunponModal"
            :title="$t('applyCoupon')"
            :money="money"
            :couponList="couponList"
            @changeCouponStatus="
                (val) => {
                    validCouponStatus = val;
                }
            "
            @cancel="$refs['CunponModal'].visible = false"
        ></CunponModal>
        <div v-if="showToast" class="u-overlay" @click.self="overlay">
            <div class="warp" role="dialog">
                <div class="top">
                    <div class="title">
                        {{ $t('notification') }}
                    </div>
                    <div class="icon" @click="close">
                        <img class="image" src="@/assets/images/common/icon_modal_close.png" alt="close icon" />
                    </div>
                </div>
                <div class="content">
                    {{ $t('bogoMaxToast', { x: newCartItem.bogoMax }) }}
                </div>
                <div class="rect" role="button" @click="close">{{ $t('confirm') }}</div>
            </div>
        </div>
    </div>
</template>

<script>
import Login from './components/Login.vue';
import Subtotal from './components/Subtotal.vue';
import Other from './components/Other.vue';
import ShopFooter from './components/Footer.vue';
import TipItem from './components/TipItem.vue';
import LoginModal from './components/LoginModal.vue';
import Cunpon from './components/Cunpon.vue';
import BannerModal from '@/components/BannerModal/BannerModal.vue';
import Upsell from './components/Upsell.vue';
import AddMealButton from '@/pos/cart/components/AddMealButton.vue';
import IntegralShow from './components/integral.vue';
import { showLoadingToast, closeToast } from 'vant';
import dayjs from 'dayjs';
import isToday from 'dayjs/plugin/isToday';
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore';
dayjs.extend(isToday);
dayjs.extend(isSameOrBefore);
import { online_checkout } from '@/api/modules/order.js';
import ChangeModal from '../cart/components/ChangeModal.vue';
import updateCartMixin from '@/mixins/updateCartMixin';
import RestingPopup from '@/pos/home/components/RestingPopup.vue';
import CunponToast from './components/CunponToolTips.vue';
import CunponModal from './components/CunponModal.vue';
import Notifier from '@/pos/confirm/components/Notifier.vue';
import NonSaleTimeModal from '@/pos/cart/components/NonSaleTimeModal.vue';
import { get_order_setting } from '@/api/modules/order.js';
import CryptoJS from 'crypto-js';
import MealChoiceButton from './components/MealChoiceButton.vue';
import Safe from '@/components/safe/index.vue';
import LoginTimeoutModal from '@/components/LoginTimeoutModal/LoginTimeoutModal.vue';
import RemarkModal from '@/components/RemarkModal/RemarkModal.vue';
import ToolTipModal from '@/components/ToolTipModal/ToolTipModal.vue';
import DialogDodal from '@/components/DialogModal/DialogModal.vue';
import CartModal from '@/components/CartModal/CartModal.vue';
import Payment from './components/payment.vue';
import Cookies from 'js-cookie';
import NavBar from '@/components/NavBar/NavBar.vue';
import { distance_check_detail } from '@/api/modules/address';
import ShopItem from './components/ShopItem.vue';
import { divide100 } from '@/utils/calculate';
import { useMainStore } from '@/store'
import { useMerchaStore } from '@/store/mercha'
import { useLanguageStore } from '@/store/language'
import { useSettingStore } from '@/store/setting'
import { useGlobalStore } from '@/store/global'
import { useCouponStore } from '@/store/coupon'
import { SwipeCell as VanSwipeCell, Button as VanButton } from 'vant';
import 'vant/es/swipe-cell/style';
import 'vant/es/button/style';
export default {
    components: {
        VanSwipeCell,
        VanButton,
        NavBar,
        NonSaleTimeModal,
        Notifier,
        RestingPopup,
        ChangeModal,
        Login,
        Subtotal,
        Other,
        ShopFooter,
        TipItem,
        LoginModal,
        AddMealButton,
        CunponToast,
        CunponModal,
        Cunpon,
        BannerModal,
        MealChoiceButton,
        IntegralShow,
        Safe,
        LoginTimeoutModal,
        RemarkModal,
        ToolTipModal,
        DialogDodal,
        CartModal,
        Payment,
        ShopItem,
        Upsell
    },
    mixins: [updateCartMixin],
    data() {
        return {
            // 餐品列表
            orderList: [],
            // 餐品订单信息
            orderInfo: {
                // 订单备注
                note: '',
                // 订单类型
                orderType: 0,
                // 小费百分比
                tipPercent: 0,
                // 小费金额
                tipAmount: 0,
                // 小费选项
                tipType: 0,
                // 是否使用积分兑换
                pointRedeem: false
            },
            // 订单金额相关
            money: {
                // 小费配置
                tipSettings: []
            },
            // 用户的信息
            user: {},

            // 点击的餐品
            mealRemark: {},
            // 要删除的餐品
            deleteMeal: {},
            show: false,
            //  是否显示休息中弹窗
            restingPopupShow: false,
            //优惠码
            couponCode: '',
            //是否开启订单备注
            orderNoteEnable: 1,
            //优惠券校验状态 0：未通过 1：通过
            validCouponStatus: 0,
            paymentMethod: 2,
            recommendMealLength: 0,
            showToast: false,
            maskClickAble: false,
            newCartItem: {},
            tipIndex: 0
        };
    },

    computed: {
        couponList() { return useCouponStore().couponList },
        couponInfo() { return useCouponStore().couponInfo },
        seatId() { return useGlobalStore().seatId },
        num() { return useGlobalStore().num },
        quickTabsList() { return useGlobalStore().quickTabsList },
        upsellSwitch() { return useGlobalStore().upsellSwitch },
        merchantInfo() { return useMainStore().merchantInfo },
        userInfo() { return useMainStore().userInfo },
        isLogin() { return useMainStore().isLogin },
        cart() { return useMainStore().cart },
        isPointsSwitch() { return useMainStore().isPointsSwitch },
        takeoutTime() { return useMerchaStore().takeoutTime },
        expectedPickupTime() { return useMerchaStore().expectedPickupTime },
        paymentSetting() { return useMerchaStore().paymentSetting },
        mId() { return useMerchaStore().mId },
        languageDiningList() { return useLanguageStore().languageDiningList },
        lang() { return useLanguageStore().lang },
        activeLang() { return useLanguageStore().activeLang },
        dingLanguage() { return useLanguageStore().dingLanguage },
        integralSettings() { return useSettingStore().integralSettings },
        orderMode() { return useMainStore().orderMode },
        appointmentTime() { return useMainStore().appointmentTime },
        deliveryAddress() { return useMainStore().deliveryAddress },
        usableCart() { return useMainStore().usableCart },
        deliverySetting() { return useMainStore().deliverySetting },
        totalCartMoney() { return useMainStore().totalCartMoney },
        availablePoints() { return useMainStore().availablePoints },
        hasBogo() { return useMainStore().hasBogo },
        discount() {
            return this.$numberFilter(this.money.discount, '00');
        },
        totalPrice() {
            return this.money.subTotal - this.orderInfo.tip + this.orderInfo.tipAmount;
        },
        /** navbar标题 */
        title() {
            const match = this.languageDiningList.find((v) => v.id === this.orderMode);
            const name = match?.name || '';
            return name ? `${this.$t('orderConfirmation')}(${name})` : this.$t('orderConfirmation');
        },
        /** 校验购物车参数 */
        cartData() {
            let { username, mobile } = this.user;
            const { merchantId, orderItemList, ...data } = {
                ...this.orderInfo,
                username,
                mobile
            };

            data.merchantId = this.merchantInfo.merchantId;
            data.orderItemList = this.usableCart;
            data.tipIndex = this.tipIndex;
            data.payType = this.paymentMethod;
            // data.orderItemList = this.usableCart.filter((item) => item.orderNum);
            if (this.couponInfo) {
                data.couponCode = this.couponInfo.couponCode;
            }
            // 预约用户
            if (this.appointmentTime) {
                data.appointmentTime = this.appointmentTime;
                data.estimatesTime = this.appointmentTime;
            }
            // 登录用户使用登录数据
            if (this.isLogin) {
                data.userId = this.userInfo.id;
            }
            // 外卖就餐方式填入地址信息
            if (this.orderInfo.orderType === 2) {
                const { mapDetail, floor, buildingName, consigneeName, consigneeMobile } = this.deliveryAddress;
                data.addr = mapDetail + floor + buildingName;
                data.username = consigneeName;
                data.mobile = consigneeMobile;
            }

            // if (this.money?.tip) {
            //     data.tip = this.money?.tip;
            //     data.tipAmount = this.money.tip;
            // }

            return data;
        },
        // 取餐时间
        estimatesTime() {
            if (!this.appointmentTime) {
                return this.$t('immediate');
            }
            if (dayjs(this.orderInfo.estimatesTime).isToday()) {
                return dayjs(this.orderInfo.estimatesTime).format('hh:mm A');
            }
            return dayjs(this.orderInfo.estimatesTime).format('DD/MM hh:mm A');
        },
        // 取餐文字描述
        predictText() {
            return this.orderMode === 2 ? this.$t('estimatedDelivery') : this.$i18n.t('estimatedPickupTime');
        },
        // 是否启用小费
        isShowTip() {
            return this.money.tipSettings && this.money.tipSettings?.filter((item) => item.isOpen).length;
        },
        // 是否达到积分抵现最低消费
        reachRedeemMinAmount() {
            return this.money.minAmount ? false : true;
        },
        //是否happyHour
        isHappyHour() {
            if (!this.money.excludedActivities) {
                return false;
            }
            return this.usableCart.some((item) => item.happyHourDiscountRate) && this.money.excludedActivities.split(',').includes('1');
        },
        // 是否使用了优惠券
        hasCoupon() {
            if (!this.money.excludedActivities) {
                return false;
            }
            return this.couponInfo?.couponId && this.money.excludedActivities.split(',').includes('2');
        },
        showIntegral() {
            // 启用积分抵扣，并且有抵扣金额 (前提条件积分功能开启)
            const isPointsEnable = this.usableCart.some((item) => item.paymentCurrency == 2);

            return (
                !this.isHappyHour &&
                !this.hasCoupon &&
                this.reachRedeemMinAmount &&
                this.integralSettings.pointsEnable &&
                this.integralSettings.redeemEnable &&
                this.integralSettings.redeemNum &&
                !isPointsEnable &&
                !this.hasBogo
            );
        },
        newIsPointsSwitch: {
            get() {
                return this.isPointsSwitch;
            },
            set(value) {
                this.setPointsSwitchStatus(value, () => {
                    this.refreshCart();
                    this.calculateCart();
                });
            }
        },
        showPoint() {
            return this.integralSettings.pointsEnable;
        },
        havePointMeal() {
            return this.usableCart.some((item) => item.point);
        },
        paymentList() {
            const paymentArr = [
                {
                    typeName: 'store',
                    label: 'inStorePayment',
                    notes: 'selectInStorePayment',
                    icon: '@/assets/images/pay/icon_store4.png',
                    type: 1
                },
                {
                    typeName: 'card',
                    label: 'creditCard',
                    icon: '@/assets/images/pay/icon_card3.png',
                    type: 2
                },

                {
                    typeName: 'applePay',
                    label: 'Apple Pay',
                    icon: '@/assets/images/pay/apply.png',
                    type: 0
                }
            ];
            const channel = {
                // 自营外卖
                2: 'deliveryEnable',
                // 门店自提
                3: 'pickupEnable',
                // 车道自提
                4: 'driveThruEnable'
            };
            let list = this.paymentSetting
                .map((item, index) => {
                    const newItem = {
                        ...item,
                        ...paymentArr[index]
                    };
                    // 检查支付方式是否启用
                    const isPaymentEnabled = newItem.enable !== 0;

                    // 检查对应渠道是否开启该支付方式
                    const isChannelEnabled = newItem[channel[this.orderMode]];
                    if (navigator.platform === 'ios' && item.paymentChannelId === 6) {
                        newItem.supportApplePay = window.ApplePaySession !== null;
                    }

                    // 支付方式启用且对应渠道开启该支付方式，则返回该支付方式
                    if (isPaymentEnabled && isChannelEnabled) {
                        return newItem;
                    }
                    return null;
                })
                .filter((item) => item !== null);

            let payList = list.filter((item) => item.paymentChannelId === 6);
            let otherList = list.filter((item) => item.paymentChannelId !== 6);
            return [...payList, ...otherList];
        },
        couponVisible() {
            const showType = this.merchantInfo?.couponOoShowType;
            return showType == 1 || (showType == 2 && this.userInfo?.id);
        }
    },
    watch: {
        merchantInfo: {
            handler(newVal, oldVal) {
                if (this.isLogin) return; //登录状态，无需弹banner
                const today = new Date().toISOString().slice(0, 10); // 获取当天日期 YYYY-MM-DD

                // 从 cookie 里取出上一次弹窗的日期
                const lastShown = Cookies.get('checkoutBannerShownDate');

                const isSameDay = lastShown == today;
                if (isSameDay) return; //同一天内，无需弹banner
                this.$nextTick(() => {
                    //banner开关开启+有图片+banner显示位置不是只有checkout页面
                    const flag = this.$refs['BannerModal'] && newVal.giftPromoBannerEnable && newVal.giftPromoBannerImg && newVal.giftPromoBannerPosition !== 1;
                    if (flag) {
                        this.$refs['BannerModal'].visible = true;
                        // 设置 cookie，过期时间 1 天
                        Cookies.set('checkoutBannerShownDate', today, { expires: 1 });
                    }
                });
            },
            deep: true,
            immediate: true
        }
    },
    mounted() {
        try{
            this.orderInfo.orderType = this.orderMode;
            if (this.orderMode == 0) {
                this.$router.replace('/pos/home/home');
                return;
            }
            const tip = JSON.parse(sessionStorage.getItem('orderParams')).tipSettings;
            this.initTipSetting(tip);
            this.getintegralSettings(this.merchantInfo.merchantId);
            //获取点餐配置
            get_order_setting({ merchantId: this.merchantInfo.merchantId }).then(({ data }) => {
                this.orderNoteEnable = data.onlineOrderBaseSettingVO.orderNoteEnable;
            });
            //onshow
            if (this.orderMode == 0) {
                return;
            }
            if (this.userInfo?.id) {
                this.getUserDetail();
            }
            this.initPaymentData();
            this.calculateCart();
        
            if (this.orderInfo.orderType === 2) {
                this.orderInfo.note = this.deliveryAddress.remark;
            }
        }catch(e){
            console.log(e)
        }
    },
    beforeUnmount() {
        // sessionStorage.removeItem('orderParams');
        // sessionStorage.removeItem('query');
    },
    unmounted() {
        useCouponStore().setCouponInfo('');
    },
    provide() {
        return {
            parentMethod: this.refreshCalcCart
        };
    },
    methods: {
        divide100,
        setPayOrderInfo(...args) { return useMainStore().setPayOrderInfo(...args) },
        renewalCart(...args) { return useMainStore().renewalCart(...args) },
        removeCart(...args) { return useMainStore().removeCart(...args) },
        refreshCart(...args) { return useMainStore().refreshCart(...args) },
        setPointsSwitchStatus(...args) { return useMainStore().setPointsSwitchStatus(...args) },
        getintegralSettings(...args) { return useSettingStore().getintegralSettings(...args) },
        getUserDetail(...args) { return useMainStore().getUserDetail(...args) },
        getCoupon(...args) { return useCouponStore().getCoupon(...args) },
        getUsabledCoupon(...args) { return useCouponStore().getUsabledCoupon(...args) },
        overlay() {
            this.showToast = false;
        },
        close() {
            this.showToast = false;
        },
        earnPointsHtml(money) {
            return `<span style="color: #ff52a1;">${money.earnPoints} ${this.$t('pts', { needDouble: money.earnPoints !== 1 ? 's' : '' })}</span>`
        },
        initPaymentData() {
            const payType = {
                0: 6,
                1: 1,
                2: 2
            };
            let array = [];
            this.paymentList.map((item) => {
                array.push(item.type);
            });
            const item = array.includes(0) && this.paymentList.find((item) => item.type == 0).supportApplePay ? 0 : array.includes(2) ? 2 : 1;
            this.paymentMethod = payType[item];
        },
        showToastFun(item) {
            this.showToast = true;
            this.newCartItem = item;
        },
        numberFilter(number, to) {
            // 如果number为false或者null 0 就直接返回 0
            if (!number) {
                return Number(0).toFixed(2);
            }
            let num = number * 1000;
            if (Number.isNaN(num)) {
                num = 0;
            }
            num = parseInt(num);
            return (Number(num) / 100000).toFixed(2);
        },
        bake() {
            // this.historyBack();
            this.$router.back();
        },
        // 初始化小费配置
        initTipSetting(tip) {
            // 获取传入的小费配置
            if (!tip) {
                return;
            }
            // 筛选出非自定义小费与启用的小费配置
            const filteredTips = tip.filter((item, index) => item.tipPercentage !== 'diyTip').filter((v) => v.isOpen);
            // 配置进行小费费用，费率初始化
            if (filteredTips.length) {
                //当先选小费，再验证优惠券之后，小票选项需要定位到之前选中的小费
                let active = this.$refs.TipItem?.active;
                if (active) {
                    let curObj = filteredTips[active];
                    if (!curObj) {
                        return;
                    }
                    this.orderInfo.tipAmount = curObj.tip;
                    this.orderInfo.tipPercent = /^[0-9]+(\.[0-9]+)?$/.test(curObj.tipPercentage) ? Number(curObj.tipPercentage) : 0;
                } else {
                    const [{ tip: tipAmount = 0, tipPercentage = '0' }] = filteredTips;

                    this.orderInfo.tipAmount = tipAmount;
                    this.orderInfo.tipPercent = tipPercentage === 'noTip' ? '0' : tipPercentage;
                }
            }
            this.money.tipSettings = tip;
            // 如果没有启用小费就将小费率以及小费费用设置为0
            if (!this.isShowTip) {
                this.orderInfo.tipAmount = 0;
                this.orderInfo.tipPercent = 0;
            }
        },
        /** 点击支付触发 */
        async toPayFun() {
            this.$gtagFun('type_ConfirmToPay');
            try {
                // 支付信息
                let payOrderInfo = { ...this.cartData, deliveryDistance: '' };

                // 游客模式添加验证码参数
                if (this.$refs['Login'].mode === 2) {
                    payOrderInfo.verifyCode = this.user.verifyCode;
                }
                // 如果是游客并且没有选择游客模式购买
                if (this.$refs['Login'].mode === 1 && !this.isLogin) {
                    // this.$toast(this.$t('selectPurchaseMethod'))
                    this.$refs.LoginModal.show = true;
                    return;
                }
                if (this.isDeliveryMoney()) {
                    return;
                }
                if (this.isTimeValid()) {
                    return;
                }
                //没有支付方式
                if (!this.paymentMethod) {
                    return;
                }
                // 购物车数量为空提示添加餐品到购物车
                if (this.usableCart.length === 0) {
                    this.$refs['ToolTipModal'].visible = true;
                    return;
                }
                // 游客模式对表单进行校验
                if (this.orderMode !== 2) {
                    await this.$refs['Login'].validate();
                }
                // 支付前再次验证购物车
                if (!this.isLogin && payOrderInfo.verifyCode === '') {
                    this.$toast(this.$t('enterVerificationCode'));
                    return;
                }
                if (!this.isLogin && this.orderMode === 2 && this.$refs['Login'].form.verifyCode === '') {
                    return this.$toast(this.$t('enterVerificationCode'));
                }

                //如果是外卖，需要获取配送距离，传给服务端，小票打印使用
                if (this.orderMode === 2) {
                    showLoadingToast({ message: this.$t('loading'), forbidClick: true, duration: 0 });
                    //获取地址的配送距离
                    let params = {
                        merchantId: this.merchantInfo.merchantId,
                        userAddr: this.deliveryAddress.mapDetail
                    };
                    const { data } = await distance_check_detail(params);
                    //判断是否是整数
                    if (data && Number.isInteger(data.deliveryDistance)) {
                        payOrderInfo.deliveryDistance = data.deliveryDistance;
                    } else {
                        //小数则保留两位小数
                        payOrderInfo.deliveryDistance = data.deliveryDistance.toFixed(2);
                    }
                    closeToast();
                }
                const res = await this.calculateCart();
                //如果checkout不成功 不继续执行
                if (!res.merchantId) {
                    return;
                }
                //当tipPercent为diyTip时重置为0（该字段没什么用）
                if (payOrderInfo?.tipPercent === 'diyTip') {
                    payOrderInfo.tipPercent = 0;
                }
                if (payOrderInfo?.tipAmount === null) {
                    payOrderInfo.tipAmount = 0;
                }
                const haveBogoMeal = this.cart.some((tar) => tar.getOneOrderItemDTO && tar.getOneOrderItemDTO.bogoSettingId && tar.getOneOrderItemDTO.quantity);
                if (haveBogoMeal || !this.showIntegral) {
                    payOrderInfo.pointRedeem = false;
                    payOrderInfo.redeemFee = 0;
                }
                // 餐品信息保存进vuex
                this.setPayOrderInfo(payOrderInfo);
                let hostname = window.location.hostname;
                let info = {
                    historyIndex: window.history.length,
                    subTotal: this.money.subTotal,
                    takeoutTime: this.takeoutTime,
                    payOrderInfo: payOrderInfo,
                    merchantInfo: this.merchantInfo,
                    cart: this.cart,
                    expectedPickupTime: this.expectedPickupTime,
                    paymentSetting: this.paymentSetting,
                    orderMode: this.orderMode,
                    appointmentTime: this.appointmentTime,
                    domain: window.location.origin + window.location.pathname + `?mid=${this.mId}`,
                    lang: this.lang,
                    languageId: JSON.parse(localStorage.getItem('languageId')),
                    activeLang: this.activeLang,
                    dingLanguage: this.dingLanguage
                };
                useGlobalStore().setPayInfo(info);
                let plaintext = JSON.stringify(info);
                const keyHex = CryptoJS.enc.Utf8.parse('nvmcol'.padEnd(16, '0'));
                const encrypted = CryptoJS.AES.encrypt(CryptoJS.enc.Utf8.parse(plaintext), keyHex, {
                    mode: CryptoJS.mode.ECB,
                    padding: CryptoJS.pad.Pkcs7
                });
                const path = encrypted.ciphertext.toString(CryptoJS.enc.Hex);
                // let path = btoa(encodeURIComponent(JSON.stringify(info).replace(/%/g, '%25')));
                let base = `https://www.fronteats.com/product/?mid=${this.mId}`;
                if (/^(\d{1,3}\.){3}\d{1,3}$/.test(hostname)) {
                    base = `${window.location.origin}/?mid=${this.mId}/`;
                } else if (hostname.includes('zbs.fronttab.com')) {
                    base = info.domain;
                } else if (hostname.includes('pre.zbs.fronttab.com') || hostname.includes('pre.zbs.fronteats.com')) {
                    base = `pre.zbs.fronttab.com/product/?mid=${this.mId}/`;
                }
                gtag('set', { page_location: '/product/pos/payment/index' });
                gtag('set', { page_path: '/product/pos/confirm/index' });
                // 手动发送 page_view 事件
                gtag('event', 'page_view');
                this.paymentMethod == 6 ? window.location.replace(`${base}#/pos/paymentMethod/index?info=${path}&jump=true`) : this.$refs.payment.payFun(info);
            } catch (e) {
                //TODO handle the exception
                this.$toast(e);
            }
        },
        /** 检查购物车，并计算价格*/
        async calculateCart(isLoading = true, isCoupon = false) {
            if (isLoading) {
                showLoadingToast({ message: this.$t('loading'), forbidClick: true, duration: 0 });
            }
            try {
                let params = JSON.parse(JSON.stringify(this.cartData));
                const removeKeys = ['serviceFeeOrderListVOList', 'deliveryFee', 'totalTaxFee', 'redeemNum', 'packFeeEnable', 'packFeeCents', 'onlineTransactionFee', 'convFee'];
                removeKeys.forEach((key) => {
                    delete params[key];
                });
                const haveBogoMeal = params.orderItemList.some((tar) => tar.getOneOrderItemDTO && tar.getOneOrderItemDTO.bogoSettingId && tar.getOneOrderItemDTO.quantity);
                if (haveBogoMeal || !this.showIntegral) {
                    params.pointRedeem = false;
                    params.redeemFee = 0;
                }
                const res = await online_checkout(params);
                //更新当前选中的优惠券金额信息
                useCouponStore().setCouponInfo({
                    ...this.couponInfo,
                    discountPrice: res.data?.validCouponVO?.discountPrice
                });
                //抛出promise异常
                if (res.code == '10006') {
                    useCouponStore().setCouponInfo('');
                    this.calculateCart();
                    return res.msg;
                }
                // 购物车检查通过返回请求成功数据
                if (res.code === '200') {
                    this.tipIndex = res.data.tipIndex;
                    this.updateCartData(res.data);
                    if (this.upsellSwitch?.ooEnable && this.upsellSwitch?.ooOnCheckout && this.upsellSwitch?.enable) {
                        this.$refs.Upsell.getRecommendMeals();
                    }
                    if (!isCoupon) {
                        this.getCouponList(res.data.noDiscountAmount);
                    }
                    return res.data;
                }
                // 购物车发生变动
                if (res.code === '10001') {
                    this.handleCartChange(res.data);
                    // 返回失败
                    return res;
                }
            } catch (error) {
                throw error;
            } finally {
                closeToast();
            }
        },
        // 更新购物车
        updateCartData(data) {
            // console.log('data', data);

            this.money = data;
            this.money.taxServiceFeeList = data.serviceFeeOrderListVOList.filter((fee) => Boolean(fee.isTax));
            this.money.noTaxServiceFeeList = data.serviceFeeOrderListVOList.filter((fee) => Boolean(!fee.isTax));
            this.orderInfo = { ...this.orderInfo, ...data };

            // 合并服务端的最新数据
            this.updateMenu(data.mealStatusVO.mealItemVOList);

            // 购物车餐品发生改变
            if (data.isChange) {
                this.$refs.ChangeModal.visible = true;
                // reject(this.$t('itemsChangedConfirmation'));
            }
            // 如果启用小费列表项发生改变就修改本地数据，并重置小费选项，计算价格
            // if (data.tipSettings && this.isTipOptionChange(data.tipSettings)) {
            //     localStorage.setItem('orderParams', JSON.stringify(data));
            //     this.initTipSetting(data.tipSettings);
            //     this.calculateCart(true, true);
            // }

            // // 如果检查购物车接口下发的数量与本地不一致再次检查购物车
            // if (data.mealStatusVO.mealItemVOList.length !== this.usableCart.length) {
            //     this.calculateCart(true, true);
            // }
        },
        // 处理购物车中发生变化的餐品
        async handleCartChange(data) {
            // 遍历查找出需要更新的数据
            const changeArr = JSON.parse(data);
            // 餐品变动弹框
            this.$refs['ChangeModal'].visible = true;

            // 检查未通过，更新本地数据
            this.filterAndSetCart(changeArr),
                // 合并服务端的最新数据
                this.updateMenu(changeArr);

            // 餐品发生变动移除本地参数
            sessionStorage.removeItem('orderParams');

            try {
                // 调用计算保证参数正确
                const res = await this.calculateCart(false);
                sessionStorage.setItem('orderParams', JSON.stringify(res.data));
                this.initTipSetting(res.data.tipSettings);
                // 再次调用计算保证结果正确
                this.calculateCart();
            } catch (error) {
                // 处理错误
            }
        },
        // 小费选项是否发生变动
        isTipOptionChange(newTipSettings) {
            // 如果启用小费列表项发生改变就修改本地数据，并重置小费选项，计算价格
            const oldTipSettings = JSON.parse(sessionStorage.getItem('orderParams')).tipSettings ?? [];
            // 对比启用的小费项是否发生变动
            const isTipSettingLengthChange = newTipSettings?.filter((item) => item.isOpen).length !== oldTipSettings?.filter((item) => item.isOpen).length;

            // 筛选出小费选项金额，并进行对比
            const newTipArr = newTipSettings.map((item) => item.tip);
            const oldTipArr = oldTipSettings.map((item) => item.tip);
            const isTipMoneyChange = !newTipArr.every((item, index) => item === oldTipArr[index]);

            return isTipSettingLengthChange || isTipMoneyChange;
        },
        // 点击备注触发的函数
        clickNote() {
            this.$refs.RemarkModal.remark = this.orderInfo.note;
            // 修改弹出框状态
            this.$refs.RemarkModal.visible = true;
        },
        // 点击弹出框确认按钮触发的函数
        updateNote(e) {
            // 将备注修改为弹出框的返回的值
            this.orderInfo.note = e;
        },
        // 点击继续加购触发的函数
        orderAdd(type) {
            if (type && type === 'continue') {
                this.$gtagFun('type_ConfirmContinueAddMeal');
            }
            // 跳转到点餐页，点餐页为上一次打开的页面
            this.$router.push({
                path: '/pos/order/index',
                query: {
                    channelOrderingId: this.orderMode
                }
            });
        },
        // 点击自定义小费触发的函数
        setTipAmount(val) {
            this.orderInfo.tipPercent = '0';
            // 更改小费类型为2，固定金额类型
            this.orderInfo.tipType = 2;
            this.tipIndex = 4;
            this.money.tip = val;
            this.orderInfo.tipPercent = '';
            this.orderInfo.tipSettings.forEach((item) => {
                if (item.tipPercentage == 'diyTip') {
                    item.tip = val;
                }
            });
            // 调用计算价格函数
            this.calculateCart(false, true);
        },
        // 点击小费选项触发的函数
        setTipPercent({ tipAmount, tipPercent, tipIndex }) {
            this.orderInfo.tipPercent = tipPercent;

            // 更改小费类型为1，百分比类型
            this.orderInfo.tipType = 2;
            this.tipIndex = tipIndex;
            this.money.tip = tipAmount;
            // 调用计算价格函数
            this.calculateCart(false, true);
        },
        // 点击确认抵扣触发
        async confirmIntegral(is) {
            // 点击了积分抵扣但是没有改变当前的状态，不发送请求
            if (this.orderInfo.pointRedeem === is) return;
            // 未设置积分同享, 已使用了优惠券再使用积分，则取消优惠券的金额
            if (this.couponInfo && is) {
                const pointsShareEnable = this.couponInfo.pointsShareEnable;
                if (!pointsShareEnable) {
                    // 未设置积分同享
                    useCouponStore().setCouponInfo('');
                    this.$refs.couponRef?.removeCoupon();
                }
            }
            this.orderInfo.pointRedeem = is;
            this.setPointsSwitchStatus(false);
            await this.updateTipAfterPriceCalc(true);
            await this.calculateCart(false, true);
        },
        // 验证优惠券后重新校验购物车
        async refreshCalcCart() {
            if (this.couponInfo) {
                const pointsShareEnable = this.couponInfo.pointsShareEnable;
                if (!pointsShareEnable) {
                    // 未设置积分同享
                    this.orderInfo.pointRedeem = false;
                }
            }
            await this.calculateCart(false, true);
        },
        // 点击餐品的减号
        clickDelete(e) {
            // if(e.quantity === 0) {
            // 	//餐品数量减到0
            // 	this.$gtagFun('reduceCartMealButtonClick','click_event')
            // }else {
            // 	//左滑删除餐品
            // 	this.$gtagFun('deleteCartMealButtonClick','click_event')
            // }
            this.show = e.show;
            this.deleteMeal = e.cartItem;
            this.$refs['DialogDodal'].visible = e.show;
        },
        // 跳转到餐品详情页
        toDetail(item) {
            this.$router.push({
                path: item.spendRewardEnable ? '/pos/freeMealDetail/index' : '/pos/mealDetail/index',
                query: {
                    isUpdate: true,
                    isPointMeal: item.paymentCurrency == 2,
                    isCart: true
                }
            });
        },
        // 确认删除触发
        removeMeal() {
            this.$refs['DialogDodal'].visible = false;
            this.show = false;
            // 调用vuex同步方法移除对于的餐品
            this.removeCart(this.deleteMeal);
            //优惠券不用更新
            this.calculateCart(true);
            //如果购物车没有餐品，重置优惠券信息
            if (!this.cartData.orderItemList?.length) {
                useCouponStore().setCouponInfo('');
            }
        },

        numberChange(good) {
            this.$gtagFun('type_ChangeConfirmtMealNum');
            let bogoNum = this.getBogoNum(good);
            const num = Math.floor(good.quantity / 2);
            if (good.getOneOrderItemDTO) {
                good.getOneOrderItemDTO.quantity = num > good.bogoMax - bogoNum ? good.bogoMax - bogoNum : num;
            }
            useMainStore().bogoCart({ newCart: this.cart, goods: good });

            this.updateTipAfterPriceCalc(this.money.validCouponVO);
        },
        minusClick(good) {
            this.$gtagFun('type_ChangeConfirmtMealNum');
            let bogoNum = this.getBogoNum(good);
            const num = Math.floor(good.quantity / 2);
            if (good.getOneOrderItemDTO) {
                good.getOneOrderItemDTO.quantity = num > good.bogoMax - bogoNum ? good.bogoMax - bogoNum : num;
            }
            useMainStore().bogoCart({ newCart: this.cart, goods: good, isUpdate: true });

            this.updateTipAfterPriceCalc(this.money.validCouponVO);
        },
        // 计算价格后重新选择小费）
        async updateTipAfterPriceCalc(state) {
            //添加餐品和删除餐品，优惠券不用更新
            await this.calculateCart(true);

            // if (this.isShowTip) {
            //     this.$refs['TipItem'].selectTipFun(this.tipIndex);
            // }
        },
        //获取优惠券列表
        getCouponList(noDiscountAmount) {
            if (this.userInfo?.id) {
                this.getUsabledCoupon({ total: noDiscountAmount, userId: this.userInfo.id });
            } else {
                this.getCoupon();
            }
        },
        // 跳转到更换点餐页
        toRepast() {
            this.$gtagFun('type_ConfirmSelectPickUpTime');
            if (!+this.merchantInfo.orderAheadEnable) {
                return;
            }
            this.$router.push({
                path: '/pos/repast/repast',
                query: {
                    confirm: true
                }
            });
        },
        // 点击餐品备注
        clickMealRemark(e) {
            this.mealRemark = e;
            this.$refs['oneRemarkModal'].remark = e.note;
            this.$refs['oneRemarkModal'].visible = true;
        },
        // 修改单品备注
        setOneRemarkModal(remark) {
            this.mealRemark.note = remark;
            let newVal = this.mealRemark;
            // 调用vuex中更新元素方法
            this.renewalCart(newVal);
        },
        isDeliveryMoney() {
            // TODO 有三处相同的逻辑判断，后续需要统一
            // 取餐方式为外卖，并且餐品价格小于最低起送价

            if (this.orderMode === 2 && this.deliverySetting?.minOrderAmount > this.money.mealAndModifierAmount - this.money.orderDiscount) {
                this.$refs.riseModal.visible = true;
                return true;
            }
            return false;
        },
        // 是否符合时间条件
        isTimeValid() {
            const getMinute = () => {
                // 根据订单模式获取相应的减去的分钟数
                return this.orderMode === 2 ? this.takeoutTime : this.expectedPickupTime;
            };
            // pauseBusinessType 暂停营业类型 0:恢复营业 1:永久暂停 2:暂停半小时 3:暂停一天
            // recoverBusinessTime 恢复营业时间戳
            const { pauseBusinessType, recoverBusinessTime } = this.merchantInfo;
            // 判断是否为暂停半小时或暂停一天
            const isPauseType2or3 = pauseBusinessType === 2 || pauseBusinessType === 3;

            if (pauseBusinessType === 1) {
                this.restingPopupShow = true;
                return true;
            }

            // 判断是否为暂停半小时或暂停一天
            if (isPauseType2or3 && this.appointmentTime) {
                // 如果在恢复营业之前，提示预约时间无效
                return this.appointmentTime && dayjs(this.appointmentTime).isBefore(recoverBusinessTime);
            }

            const calculateValidTime = () => {
                // 需要减去的分钟
                let minute = getMinute();

                // 计算时间
                let date = dayjs(this.appointmentTime).subtract(minute, 'minute');

                // 判断营业时间是否存在 并且预约时间不能在当前时间之前
                return this.appointmentTime && !dayjs().isSameOrBefore(date);
            };

            if (calculateValidTime()) {
                this.$refs['CartModal'].visible = true;
                return true;
            }

            return false;
        },
        // 预计取餐无效点击弹框
        CartModal() {
            // 跳转到更换点餐页
            this.$refs['CartModal'].visible = false;
            this.$router.push({
                path: '/pos/repast/repast',
                query: {
                    confirm: true
                }
            });
        },
        // 前往登录页
        toLoginPage() {
            this.$gtagFun('type_ConfirmUserLogin');
            this.$router.push({
                path: '/pos/login/index',
                query: {
                    type: 'redirect'
                }
            });
        },
        // 游客模式购买
        guestShopping() {
            this.$refs.Login.mode = 2;
            this.toTop();
        },
        // 回到顶部
        toTop() {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        },
        // 处理积分抵现点击
        async handleIntegralClick() {
            // v3.1.9
            // 点击积分抵扣，获取用户最新的积分情况
            await this.getUserDetail();
            // 获取最新积分后需要通过check接口获取最新的可以使用积分情况
            this.calculateCart(false, true);
        },
        openNonSaleTimeModal() {
            this.$refs.NonSaleTimeModal.open();
        },
        //设置支付方式
        setPayment(item, count) {
            if (item == null) {
                this.paymentMethod = null;
                return;
            }
            const payType = {
                0: 6,
                1: 1,
                2: 2
            };
            this.paymentMethod = payType[item];
            //初始化第一次支付方式不计算价格
            if (count != 1) {
                this.calculateCart();
            }
        },
        openCouponModalFun() {
            this.$refs['CunponModal'].visible = true;
        }
    }
};
</script>

<style lang="scss" scoped>
.u-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: rgba(0, 0, 0, 0.6);
    z-index: 999;
}

.navBar {
    border-bottom: 1px solid #e6e6e6;
}

.confirm {
    width: 100%;
    // min-height: 100vh;
    background-color: #f5f5f5;
    padding-bottom: 119px;

    &--content {
        width: inherit;
        box-sizing: border-box;

        &--cart {
            background-color: #ffffff;

            border-radius: 15px;
            padding-bottom: 15px;

            &--header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                height: 62.5px;
                padding: 0 10px;

                .title {
                    font-size: 18px;
                    font-weight: 500;
                    line-height: 22.4px;
                }

                .btn {
                    padding: 6.5px 15px;
                    border: 1px solid #7469f4;
                    color: #7469f4;
                    font-size: 14px;
                    font-weight: 500;
                    line-height: 19.5px;
                    border-radius: 20px;
                }
            }

            &--upsell {
                margin: 0 10px;
                margin-top: 5px;
                padding: 10px;
                background-color: #f6f2ff;
                border-radius: 10px;

                .title {
                    font-size: 14px;
                    color: #333;
                    margin-bottom: 15px;
                }
            }
        }

        &--mealWrp {
            width: 100%;

            padding: 0 16px;
            box-sizing: border-box;

            &--titleWrp {
                width: 100%;
                padding: 14px 0;
                display: flex;
                justify-content: space-between;
                align-items: center;
                color: #999999;

                .title {
                    font-size: 15px;
                }

                .time {
                    font-size: 14px;
                    font-weight: 600;
                    color: #333333;
                }

                .wrapper {
                    display: flex;
                    align-items: center;

                    & > .image {
                        width: 16px;
                        height: 16px;
                    }
                }
            }
        }
    }
}

.card {
    margin: 10px 15px;

    padding: 15px 10px;
    box-sizing: border-box;
    border-radius: 15px;
    background-color: #ffffff;
}

.cunponClass {
}

.cart-swipe-cell {
    :deep(.van-swipe-cell__right) {
        align-items: stretch;
    }

    .cart-swipe-delete {
        height: 100%;
        min-width: 72px;
        padding: 0 12px;
        border-radius: 0;
    }
}

.lastItem {
    border-bottom-left-radius: 15px;
    border-bottom-right-radius: 15px;
}

.safe {
    margin-top: 22px;
}

.points-box {
    padding: 10px 15px;
    background-color: #f5f5f8;
    border-radius: 10px;
    margin: 0 10px;
    box-sizing: border-box;

    &-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 16px;

        &-title {
            &-points {
                margin-left: 5px;
                color: #7469f4;
            }
        }

        &-btn {
            display: flex;
            align-items: center;

            &-text {
                margin-right: 5px;
            }
        }
    }
}

.warp {
    width: 343px;
    min-height: 213.5px;
    padding: 0 16px 32px;
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    background-color: #fff;
    border-radius: 8px;
    box-sizing: border-box;
}

.top {
    width: 343px;
    min-height: 54px;
    margin-bottom: 32px;
    padding: 0 16px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1px solid #e6e6e6;
    box-sizing: border-box;

    .title {
        font-size: 18px;
        font-weight: 600;
        color: #333;
    }

    .icon {
        width: 24px;
        height: 24px;

        .image {
            width: 100%;
            height: 100%;
        }
    }
}

.content {
    flex: 1;
    margin-bottom: 32px;
    display: flex;
    justify-content: center;
    flex-direction: column;
    font-size: 16px;
    color: #333;

    .text {
        font-size: 14px;
        color: #999;
    }
}

.rect {
    width: 100px;
    padding: 10px 12px;
    text-align: center;
    font-size: 15px;
    font-weight: 600;
    color: #fff;
    background-color: #7469f4;
    border-radius: 21px;
}

.formTast {
    max-width: 750px;
    width: 100%;
    position: fixed;
    padding: 16px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 89;
    box-sizing: border-box;
    bottom: 91px;
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    background-image: url('@/assets/images/confirm/toast.svg');
    padding: 5.5px 15px;
    background-repeat: no-repeat;
    background-position: center;
    font-size: 16px;
    .money {
        margin-right: 5px;
    }
}
</style>
