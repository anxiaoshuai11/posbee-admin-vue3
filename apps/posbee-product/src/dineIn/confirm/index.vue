<template>
    <div class="confirm">
        <NavBar :title="title"></NavBar>
        <div class="confirm--content">
            <Login ref="Login" id="logins" v-model:user="user" :onlineOrderBaseSettingVO="onlineOrderBaseSettingVO" :deliveryAddress="deliveryAddress" :orderMode="orderMode" @confirm="isVerifyModalConfirm"></Login>
            <div class="confirm--content--mealWrp mag-12">
                <div class="confirm--content--cart">
                    <div class="confirm--content--cart--header">
                        <div class="title">{{ $t('orderSummary') }}</div>
                        <div class="btn" @click="orderAdd('continue')">{{ $t('continueToAdd') }}</div>
                    </div>
                    <Notifier v-if="nonSaleTimeMenuList.length > 0" @click="openNonSaleTimeModal" />
                    <div v-for="(item, index) in usableCart" :key="item.addTime" :class="[{ lastItem: index == usableCart.length - 1 }]">
                        <ShopItem :show="show" :cartItem="item" :needless="merchantInfo.itemNoteEnable" @numberChange="numberChange" :showLiner="index !== usableCart.length - 1" @minusClick="minusClick" @remarkBtn="clickMealRemark" @toDetail="toDetail" @delete="clickDelete"></ShopItem>
                    </div>
                </div>
            </div>
            <Subtotal class="card" :totalPrice="money.subTotal" :money="money" :orderInfo="orderInfo"></Subtotal>
            <div class="card" v-if="orderNoteEnable">
                <Other :orderNoteEnable="orderNoteEnable" :IntegralSP="integralSettings" :note="orderInfo.note" :totaoPri="money.mealAndModifierAmount" :pointRedeem="orderInfo.pointRedeem" :deductibleAmount="orderInfo.deductibleAmount" :useablePoints="money.usablePoint" @clickNote="clickNote"></Other>
            </div>
            <ShopFooter bottom="62" :isDisabled="submitDisabled" :totalPrice="money.subTotal" @submit="toPayFun">{{ $t('goToPayment') }}</ShopFooter>
        </div>
        <RemarkModal :text="orderInfo.note" :quickTabList="quickTabList" ref="RemarkModal" @BtnFun="updateNote"></RemarkModal>
        <RemarkModal :text="mealRemark.note" :quickTabList="quickTabList" ref="oneRemarkModal" @BtnFun="setOneRemarkModal"></RemarkModal>
        <DialogDodal ref="DialogDodal" :confirmBtnText="$t('confirm')" :cancelBtnText="$t('cancel')" @confirm="removeMeal" @close="show = false">{{ $t('confirmDeleteDish') }}</DialogDodal>
        <ChangeModal ref="ChangeModal" />
        <NonSaleTimeModal ref="NonSaleTimeModal" :list="nonSaleTimeMenuList"></NonSaleTimeModal>
        <ToolTipModal ref="ToolTipModal" @confirm="orderAdd">{{ $t('addDish') }}</ToolTipModal>
        <QrOutsideModal :visible="qrOutsideModalVisible" @close="qrOutsideModalVisible = false" />
    </div>
</template>

<script>
import Login from './components/Login.vue';
import Subtotal from './components/Subtotal.vue';
import Other from './components/Other.vue';
import ShopFooter from './components/Footer.vue';
import { showLoadingToast, closeToast } from 'vant';
import { online_checkout } from '@/api/modules/order.js';
import { quickTabsList } from '@/api/modules/meal.js';
import { useMainStore } from '@/store';
import { useMerchaStore } from '@/store/mercha';
import { useGlobalStore } from '@/store/global';
import { useCouponStore } from '@/store/coupon';
import { useLanguageStore } from '@/store/language';
import { useSettingStore } from '@/store/setting';
import ChangeModal from '@/dineIn/cart/components/ChangeModal.vue';
import Notifier from '@/dineIn/confirm/components/Notifier.vue';
import { get_order_setting, getQrStatus } from '@/api/modules/order.js';
import { online_pay } from '@/api/modules/order.js';
import NonSaleTimeModal from '@/pos/cart/components/NonSaleTimeModal.vue';
import QrOutsideModal from '@/components/QrOutsideModal/index.vue';

export default {
    components: { Notifier, ChangeModal, NonSaleTimeModal, Login, Subtotal, Other, ShopFooter, QrOutsideModal },
    data() {
        return {
            orderList: [],
            orderInfo: { note: '', orderType: 0, tipPercent: 0, tipAmount: 0, tipType: 0, pointRedeem: false },
            money: { tipSettings: [] }, user: {}, quickTabList: [], mealRemark: {}, deleteMeal: {},
            show: false, couponCode: '', orderNoteEnable: 1, validCouponStatus: 0, isVerify: false,
            tableStatus: false, onlineOrderBaseSettingVO: {}, qrOutsideModalVisible: false, nonSaleTimeMenuList: []
        };
    },
    computed: {
        couponList() { return useCouponStore().couponList; },
        couponInfo() { return useCouponStore().couponInfo; },
        seatId() { return useGlobalStore().seatId; },
        num() { return useGlobalStore().num; },
        merchantInfo() { return useMainStore().merchantInfo; },
        userInfo() { return useMainStore().userInfo; },
        isLogin() { return useMainStore().isLogin; },
        cart() { return useMainStore().cart; },
        takeoutTime() { return useMerchaStore().takeoutTime; },
        expectedPickupTime() { return useMerchaStore().expectedPickupTime; },
        paymentSetting() { return useMerchaStore().paymentSetting; },
        mId() { return useMerchaStore().mId; },
        languageDiningList() { return useLanguageStore().languageDiningList; },
        lang() { return useLanguageStore().lang; },
        activeLang() { return useLanguageStore().activeLang; },
        integralSettings() { return useSettingStore().integralSettings; },
        orderMode() { return useMainStore().orderMode; },
        appointmentTime() { return useMainStore().appointmentTime; },
        deliveryAddress() { return useMainStore().deliveryAddress; },
        usableCart() { return useMainStore().usableCart; },
        deliverySetting() { return useMainStore().deliverySetting; },
        totalCartMoney() { return useMainStore().totalCartMoney; },
        option() { return [{ text: this.$t('delete'), style: { backgroundColor: '#f56c6c', height: '90%' } }]; },
        title() {
            const [{ name }] = this.languageDiningList.filter((v) => v.id === this.orderMode);
            return `${this.$t('orderConfirmation')}(${name})`;
        },
        cartData() {
            let { username, mobile } = this.user;
            const { merchantId, orderItemList, ...data } = { ...this.orderInfo, username, mobile };
            data.merchantId = this.merchantInfo.merchantId;
            data.orderItemList = this.usableCart;
            return data;
        },
        submitDisabled() { return this.onlineOrderBaseSettingVO?.qrSmsVerEnable === 1 ? this.isVerify : true; },
        qrLimit() { return this.merchantInfo?.qrLimitDistance; }
    },
    mounted() {
        this.orderInfo.orderType = this.orderMode;
        this.gatQuickTabsList();
        useSettingStore().getintegralSettings(this.merchantInfo.merchantId);
        get_order_setting({ merchantId: this.merchantInfo.merchantId })
            .then(({ data }) => { this.onlineOrderBaseSettingVO = data.onlineOrderBaseSettingVO; this.orderNoteEnable = data.onlineOrderBaseSettingVO.orderNoteEnable; })
            .catch(() => { this.onlineOrderBaseSettingVO.qrSmsVerEnable = 1; });
        this.calculateCart();
    },
    beforeUnmount() {
        // sessionStorage.removeItem('orderParams');
        // sessionStorage.removeItem('query');
        useCouponStore().setCouponInfo('');
    },
    methods: {
        async toPayFun() {
            try {
                const needSmsVerify = this.onlineOrderBaseSettingVO?.qrSmsVerEnable === 1;
                if (!this.$refs['Login'].isVerify) { await this.$refs['Login'].validate(); if (needSmsVerify) return; }
                const payOrderInfo = { ...this.cartData };
                payOrderInfo.customerSize = this.num;
                payOrderInfo.tableId = this.seatId;
                const loginInfo = JSON.parse(localStorage.getItem('loginInfo') || '{}');
                payOrderInfo.deviceId = loginInfo.phone;
                payOrderInfo.mobile = loginInfo.phone;
                if (this.usableCart.length === 0) { 
                    this.$refs['ToolTipModal'].visible = true; return; 
                }
                if (!this.isLogin && payOrderInfo.verifyCode === '') { 
                    this.$toast(this.$t('enterVerificationCode')); return; 
                }
                await this.calculateCart();
                useMainStore().setPayOrderInfo(payOrderInfo);
                const data = { orderInfo: payOrderInfo, payChannelType: 0 };
                if (this.qrLimit) {
                    const locationInfo = await this.getLocationInfo();
                    if (locationInfo.longitude && locationInfo.latitude) { 
                        data.orderInfo.longitude = locationInfo.longitude; 
                        data.orderInfo.latitude = locationInfo.latitude; 
                    }
                }
                this.goPaly(data);
            } catch (e) { 
                this.$toast(e); 
            }
        },
        async goPaly(data) {
            showLoadingToast({ message: this.$t('loading'), forbidClick: true, duration: 0 });
            try {
                const state = await this.checkTableStatus();
                if (!state.data) { this.$router.push({ path: '/dineIn/qrRetry/index', query: { payInfo: JSON.stringify(data) } }); return; }
                const res = await online_pay(data);
                if (res.code == '10005') { 
                    this.$router.push('/pos/accountCancel/accountCancel'); 
                }
                if (res.code === '10001') { 
                    this.notifyUserOfMenuItemUpdate(res); 
                    return; 
                }
                if (res.code === '500') { 
                    this.$toast(res.msg);
                     return; 
                }
                if (res.data.orderId) { 
                    useMainStore().clearCart(); 
                    this.$router.replace({ 
                        path: '/dineIn/orderDetail/index', 
                        query: { 
                            orderId: res.data.orderId, 
                            pay: true, 
                            jump: true 
                        } 
                    }); 
                }
            } catch (e) {} finally { 
                closeToast(); 
            }
        },
        async calculateCart(isLoading = true) {
            if (isLoading) showLoadingToast({ message: this.$t('loading'), forbidClick: true, duration: 0 });
            try {
                if (this.qrLimit) {
                    const locationInfo = await this.getLocationInfo();
                    if (locationInfo.longitude && locationInfo.latitude) { this.cartData.longitude = locationInfo.longitude; this.cartData.latitude = locationInfo.latitude; }
                }
                const res = await online_checkout(this.cartData);
                if (res.code === '200') { this.updateCartData(res.data); return res.data; }
                if (res.code === '500') return res.msg;
                if (res.code === '10001') { this.handleCartChange(res.data); return res; }
                if (res.code == '10007') { this.qrOutsideModalVisible = true; return res; }
            } catch (error) { throw error; } finally { closeToast(); }
        },
        updateCartData(data) {
            this.money = data;
            this.orderInfo = { ...this.orderInfo, ...data };
            // TODO: this.updateMenu(data.mealStatusVO.mealItemVOList) from mixin
            if (data.isChange) { this.$refs.ChangeModal.visible = true; }
            if (data.mealStatusVO.mealItemVOList.length !== this.usableCart.length) { this.calculateCart(); }
        },
        async handleCartChange(data) {
            const changeArr = JSON.parse(data);
            this.$refs['ChangeModal'].visible = true;
            // TODO: this.filterAndSetCart(changeArr) from mixin
            // TODO: this.updateMenu(changeArr) from mixin
            sessionStorage.removeItem('orderParams');
            try { 
                const res = await this.calculateCart(false); 
                sessionStorage.setItem('orderParams', JSON.stringify(res.data)); 
                this.calculateCart(); 
            } catch (error) { 
                console.log('error');
            }
        },
        clickNote() { this.$refs.RemarkModal.remark = this.orderInfo.note; this.$refs.RemarkModal.visible = true; },
        updateNote(e) { this.orderInfo.note = e; },
        orderAdd(type) { this.$router.push({ path: '/dineIn/order/index', query: { channelOrderingId: this.orderMode } }); },
        clickDelete(e) { this.show = e.show; this.deleteMeal = e.cartItem; this.$refs['DialogDodal'].visible = e.show; },
        toDetail() { this.$router.push({ path: '/dineIn/mealDetail/index', query: { isUpdate: true } }); },
        removeMeal() { this.$refs['DialogDodal'].visible = false; this.show = false; useMainStore().removeCart(this.deleteMeal); this.calculateCart(); },
        async gatQuickTabsList() {
            try { 
                const res = await quickTabsList({ merchantId: this.merchantInfo.merchantId, type: 1 }); 
                this.quickTabList = res.data; 
            } catch (e) { 
                console.log('error');
            }
        },
        numberChange() { this.updateTipAfterPriceCalc(); },
        minusClick() { this.updateTipAfterPriceCalc(); },
        async updateTipAfterPriceCalc() { await this.calculateCart(); },
        clickMealRemark(e) { this.mealRemark = e; this.$refs['oneRemarkModal'].remark = e.note; this.$refs['oneRemarkModal'].visible = true; },
        setOneRemarkModal(remark) { this.mealRemark.note = remark; useMainStore().renewalCart(this.mealRemark); },
        openNonSaleTimeModal() { this.$refs.NonSaleTimeModal.open(); },
        checkTableStatus() { return getQrStatus({ tableId: this.seatId }); },
        isVerifyModalConfirm(val) { this.isVerify = val; },
        getLocationInfo() {
            return new Promise((resolve) => {
                let resolved = false;
                const timeout = setTimeout(() => { if (!resolved) { resolved = true; resolve({ longitude: null, latitude: null }); } }, 5000);
                if (navigator.geolocation) {
                    navigator.geolocation.getCurrentPosition(
                        (pos) => { if (!resolved) { resolved = true; clearTimeout(timeout); resolve({ longitude: pos.coords.longitude, latitude: pos.coords.latitude }); } },
                        () => { if (!resolved) { resolved = true; clearTimeout(timeout); resolve({ longitude: null, latitude: null }); } },
                        { timeout: 5000 }
                    );
                } else { resolved = true; clearTimeout(timeout); resolve({ longitude: null, latitude: null }); }
            });
        }
    }
};
</script>

<style lang="scss" scoped>
.confirm {
    width: 100%; background-color: #f5f5f5; padding-bottom: 119px;
    &--content {
        width: inherit; box-sizing: border-box;
        &--cart {
            background-color: #ffffff; border-radius: 15px;
            &--header {
                display: flex; justify-content: space-between; align-items: center; height: 63px; padding: 0 10px;
                .title { font-size: 16px; font-weight: 500; line-height: 22px; }
                .btn { padding: 7px 15px; border: 1px solid #7469f4; color: #7469f4; font-size: 14px; font-weight: 500; line-height: 20px; border-radius: 20px; cursor: pointer; }
            }
        }
        &--mealWrp { width: 100%; padding: 0 16px; box-sizing: border-box; }
    }
}
.card { margin: 10px 15px; padding: 15px 10px; box-sizing: border-box; border-radius: 15px; background-color: #ffffff; }
.lastItem { border-bottom-left-radius: 15px; border-bottom-right-radius: 15px; }
</style>
