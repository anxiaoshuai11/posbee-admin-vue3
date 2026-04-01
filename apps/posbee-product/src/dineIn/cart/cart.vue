<template>
    <div class="shop" @click.stop>
        <div class="navbar--content">
            <div class="navbar--content--left">
                <div>{{ $t('cart') }}</div>
                <div class="minOrderAmount" v-if="cart.length && orderMode == 2">{{ $t('minOrderAmount') }}: ${{ deliverySetting ? (deliverySetting.minOrderAmount / 100).toFixed(2) : 0 }}</div>
            </div>
            <img class="closed" src="@/assets/images/common/icon_modal_close2.png" alt="close icon" @click="closedModel" />
        </div>
        <div class="shop--contentWrp" v-if="cart.length">
            <template v-if="usableCart.length">
                <div v-for="(item, index) in usableCart" :key="item.addTime" :class="[{ swipeItem: index == 0 }, { lastItem: index == usableCart.length - 1 && cannotMealList.length == 0 }]">
                    <ShopItem :ref="'ShopItem' + index" :cartItem="item" :show="show" :needless="merchantInfo.itemNoteEnable" :isZeroTax="false" :showPic="false" :showLiner="index !== usableCart.length - 1" @remarkBtn="remarkBtn" @numberChange="numberChange" @minusClick="minusClick" @toDetail="toDetail(item)" @delete="removeMeal"></ShopItem>
                </div>
            </template>
            <template v-if="cannotMealList.length">
                <div class="shop--contentWrp-unavailableTitle">{{ $t('unavailableProducts') }}</div>
                <div class="shop--contentWrp--unavailableWrp">
                    <div v-for="(item, index) in cannotMealList" :key="item.addTime" :class="[{ swipeItem: index == 0 && usableCart.length == 0 }, { lastItem: index == cannotMealList.length - 1 }]">
                        <ShopItem :cartItem="item" :showLiner="index !== cannotMealList.length - 1" :show="show" :isZeroTax="false" @remarkBtn="remarkBtn" @numberChange="numberChange" @minusClick="minusClick" @toDetail="toDetail"></ShopItem>
                    </div>
                </div>
            </template>
        </div>
        <div v-if="!cart.length" class="empty-cart">
            <img src="@/assets/images/shopping/cart_empty.png" class="empty-icon" />
            <span>{{ $t('noDishesAvailable') }}</span>
        </div>
        <DialogDodal ref="DialogDodal" :confirmBtnText="$t('confirm')" :cancelBtnText="$t('cancel')" @confirm="confirmRemove" @close="closeRemove">{{ $t('confirmDeleteDish') }}</DialogDodal>
        <DialogDodal ref="RemoveDodal" id="clearModals" class="clearModals" :style="clearStyle" :confirmBtnText="$t('confirm')" :cancelBtnText="$t('cancel')" @confirm="clearCart(), ($refs.RemoveDodal.visible = false)">{{ $t('confirmClearCart') }}</DialogDodal>
        <ChangeModal ref="ChangeModal" />
        <RestingPopup v-model:show="restingPopupShow"></RestingPopup>
        <ShopFooter v-if="cart.length" :totalPrice="totalCartMoney" :orderMode="orderMode" @submit="gotoresult" @clear="clickClear">{{ $t('proceedToCheckout') }}</ShopFooter>
        <RemarkModal class="remarkModals" ref="RemarkModal" :quickTabList="quickTabList" @BtnFun="updateCart"></RemarkModal>
        <LoginTimeoutModal />
    </div>
</template>

<script>
import ShopFooter from './components/Footer.vue';
import ChangeModal from './components/ChangeModal.vue';
import AddMealButton from './components/AddMealButton.vue';
import { showLoadingToast, closeToast } from 'vant';
import { quickTabsList } from '@/api/modules/meal.js';
import { onlineOrderDistanceCheck } from '@/api/modules/address.js';
import { useMainStore } from '@/store';
import { useMerchaStore } from '@/store/mercha';
import { useGlobalStore } from '@/store/global';
import RestingPopup from '@/pos/home/components/RestingPopup.vue';
import { online_checkout } from '@/api/modules/order';
import { intlDateTimeFormat } from '@/utils/time.js';

export default {
    components: { RestingPopup, ShopFooter, ChangeModal, AddMealButton },
    props: {
        tarBar: { type: Boolean, default: true },
        showGoBack: { type: Boolean, default: false }
    },
    data() {
        return {
            modeVisible: false, modeOption: [], channelOrderingId: '', show: false, removeId: 0, remarkId: 0, orderId: 2,
            showOption: false, quickTabList: [], minDeliveryAmount: 0, random: 0, restingPopupShow: false, clearStyle: {},
            firstOpen: { clear: 0, remark: 0 }
        };
    },
    computed: {
        merchantInfo() { return useMainStore().merchantInfo; },
        cart() { return useMainStore().cart; },
        userInfo() { return useMainStore().userInfo; },
        isLogin() { return useMainStore().isLogin; },
        takeoutTime() { return useMerchaStore().takeoutTime; },
        expectedPickupTime() { return useMerchaStore().expectedPickupTime; },
        diningStyleVO() { return useMainStore().diningStyleVO; },
        deliverySetting() { return useMainStore().deliverySetting; },
        appointmentTime() { return useMainStore().appointmentTime; },
        orderMode() { return useMainStore().orderMode; },
        deliveryAddress() { return useMainStore().deliveryAddress; },
        usableCart() { return useMainStore().usableCart; },
        totalCartMoney() { return useMainStore().totalCartMoney; },
        presenTime() { return useMainStore().presenTime; },
        cartTotal() { return useMainStore().cartTotal; },
        isOpeningHours() { return useMainStore().isOpeningHours; },
        option() {
            return [{ text: this.$t('delete'), style: { backgroundColor: '#f56c6c', height: '90%' } }];
        },
        cannotMealList() {
            let newcart = [];
            if (this.cart.length) {
                newcart = this.cart.filter((v) => {
                    let channelIds = v.channelIds.includes(this.orderMode);
                    let mealStatus = [3, 4, 5, 6, 7].includes(v.mealStatus);
                    let modifierStatus = v.modifierDTOList.length == 0 ? false : v.modifierDTOList.some((item) => item.modifierStatus !== 0 && item.modifierStatus !== 1);
                    if (!channelIds || mealStatus || modifierStatus) return v;
                });
            }
            return newcart;
        },
        appointment() {
            let value;
            let time = this.appointmentTime ? this.appointmentTime : this.presenTime;
            if (time) { value = intlDateTimeFormat({ timestamp: time, format: 'MM/DD hh:mm A' }); }
            else { value = this.$t('immediate'); }
            return value;
        },
        isBringMeal() { return !+this.merchantInfo.orderAheadEnable; },
        qrLimit() { return this.merchantInfo?.qrLimitDistance; }
    },
    watch: {
        usableCart() { this.random = Math.random(); }
    },
    beforeRouteEnter(to, from, next) { next((vm) => {}); },
    mounted() { this.init(); },
    methods: {
        init() {
            const mainStore = useMainStore();
            const merchaStore = useMerchaStore();
            Promise.allSettled([this.gatQuickTabsList(), merchaStore.getOnlineSetting()]);
            if (this.cart.length) { this.refreshCart(); }
        },
        remarkBtn(id) {
            this.remarkId = id;
            this.$refs['RemarkModal'].remark = id.note;
            this.$refs['RemarkModal'].visible = true;
        },
        async refreshCart() {
            try {
                let data = await this.disposeData(this.cart);
                await this.clickSettle(data);
            } catch (e) {}
        },
        async disposeData(orderItemList) {
            const mainStore = useMainStore();
            let data = {
                merchantId: this.merchantInfo.merchantId, orderItemList, orderType: this.orderMode,
                pointRedeem: false, tipAmount: 0, tipPercent: 0, tipType: 0,
                mobile: this.userInfo.mobile || '', userId: this.userInfo.id || '', username: this.userInfo.username || ''
            };
            if (this.qrLimit) {
                await new Promise((resolve) => {
                    let resolved = false;
                    const timeout = setTimeout(() => { if (!resolved) { resolved = true; resolve(); } }, 5000);
                    if (navigator.geolocation) {
                        navigator.geolocation.getCurrentPosition(
                            (pos) => { if (!resolved) { resolved = true; clearTimeout(timeout); data.longitude = pos.coords.longitude; data.latitude = pos.coords.latitude; resolve(); } },
                            () => { if (!resolved) { resolved = true; clearTimeout(timeout); resolve(); } },
                            { timeout: 5000 }
                        );
                    } else { resolved = true; clearTimeout(timeout); resolve(); }
                });
            }
            return data;
        },
        async clickSettle(data) {
            showLoadingToast({ message: this.$t('loading'), forbidClick: true, duration: 0 });
            return new Promise(async (resolve, reject) => {
                try {
                    const res = await online_checkout(data);
                    if (res.code === '200') {
                        this.updateMenu(res.data.mealStatusVO.mealItemVOList);
                        resolve(res);
                    }
                    if (res.code === '10001') {
                        this.$refs['ChangeModal'].visible = true;
                        const changeArr = JSON.parse(res.data);
                        await this.filterAndSetCart(changeArr);
                        this.updateMenu(changeArr);
                        reject(res);
                    }
                    if (res.code == '10007') { this.$emit('showQrOutsideModal'); reject(res); }
                } catch (e) { reject(e); }
                finally { closeToast(); }
            }).finally(() => { closeToast(); });
        },
        isOrderTimeValid() {
            const { pauseBusinessType } = this.merchantInfo;
            if (pauseBusinessType === 1 || (this.orderMode == 14 && !this.isOpeningHours)) {
                this.restingPopupShow = true; return false;
            }
            return true;
        },
        async gotoresult() {
            try {
                if (!this.isOrderTimeValid()) return;
                if (this.usableCart.length === 0) { 
                    this.$toast(this.$t('addDish')); 
                    return; 
                }
                let data = await this.disposeData(this.usableCart);
                const res = await this.clickSettle(data);
                if (res.code == 200) {
                    sessionStorage.setItem('orderParams', JSON.stringify(res.data));
                    this.$emit('closeCart');
                    setTimeout(() => { this.$router.push('/dineIn/confirm/index'); }, 500);
                }
            } catch (e) { 
                console.log('error');
            }
        },
        clickClear() { this.$refs.RemoveDodal.visible = true; },
        changeOrderMethod(e) {
            this.orderId = e.id;
            useMerchaStore().setOrderMode(e.id);
        },
        numberChange(good) { useMainStore().renewalCart(good); },
        minusClick(good) { useMainStore().renewalCart(good); },
        toDetail(item) {
            this.$emit('closeCart');
            this.$router.push({ path: '/dineIn/mealDetail/index', query: { isUpdate: true } });
        },
        removeMeal(e) {
            this.show = e.show;
            this.$refs['DialogDodal'].visible = e.show;
            this.removeId = e.cartItem;
        },
        confirmRemove() {
            this.$refs['DialogDodal'].visible = false;
            useMainStore().removeCart(this.removeId);
        },
        closeRemove() { this.show = false; },
        updateCart(remark) {
            this.remarkId.note = remark;
            useMainStore().renewalCart(this.remarkId);
        },
        clearCart() { useMainStore().clearCart(); },
        async gatQuickTabsList() {
            try {
                const res = await quickTabsList({ merchantId: this.merchantInfo.merchantId, type: 1 });
                this.quickTabList = res.data;
            } catch (e) { 
                console.log('error');
            }
        },
        getonlineOrderDistanceCheck(userAddr) {
            return new Promise(async (resolve) => {
                try {
                    const data = { merchantId: this.merchantInfo.merchantId, userAddr };
                    const res = await onlineOrderDistanceCheck(data);
                    resolve(res.code == 500);
                } catch (error) { resolve(false); }
            });
        },
        closedModel() { this.$emit('closeCart'); }
    }
};
</script>

<style lang="scss" scoped>
.navBar { border-bottom: 1px solid #e6e6e6; }
.navbar {
    &--content {
        width: 100%; height: 54px; padding: 10px 15px; display: flex; align-items: center;
        justify-content: space-between; background-color: #ffffff; border-radius: 15px 15px 0 0;
        font-size: 16px; line-height: 22px; color: #333333; font-weight: 500; box-sizing: border-box;
        &--left { display: flex; .minOrderAmount { margin-left: 15px; } }
        .closed { width: 24px; height: 24px; }
    }
    &--emptyBtn { color: #ff3a3a; font-size: 14px; font-weight: 500; line-height: 18px; margin-left: auto; }
}
.shop {
    position: relative; height: 520px; background-color: #f5f5f8; border-radius: 15px 15px 0 0;
    &--contentWrp {
        width: inherit; padding: 0 10px; box-sizing: border-box; margin-top: 10px; height: 360px; overflow: auto;
        .swipeItem { border-top-left-radius: 15px; border-top-right-radius: 15px; }
        .lastItem { border-bottom-left-radius: 15px; border-bottom-right-radius: 15px; }
        &-unavailableTitle { font-size: 16px; font-weight: 500; color: #666666; margin: 20px 0 10px; }
        &--unavailableWrp { box-sizing: border-box; }
    }
}
.empty-cart {
    display: flex; flex-direction: column; align-items: center; justify-content: center; padding-top: 100px;
    .empty-icon { width: 90px; height: 90px; margin-bottom: 10px; }
    span { color: #999; font-size: 14px; }
}
</style>
