<template>
    <div class="shop" @click.stop>
        <!-- 导航栏 -->
        <div class="navbar--content">
            <div class="navbar--content--left">
                <div>{{ $t('cart') }}</div>
                <div class="minOrderAmount" v-if="cart.length && orderMode == 2">{{ $t('minOrderAmount') }}: ${{ deliverySetting ? (deliverySetting.minOrderAmount / 100).toFixed(2) : 0 }}</div>
            </div>
            <img class="closed" src="@/assets/images/common/icon_modal_close2.png" alt="close icon" @click="closedModel" />
        </div>

        <div class="points-box" v-if="isLogin && showPoint && havePointMeal">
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
        <!-- 餐品区域 -->
        <div class="shop--contentWrp hide-scrollbar" :style="{ height: isLogin && showPoint && havePointMeal ? '310px' : '360px' }" v-if="cart.length">
            <!-- 可用餐品 -->
            <template v-if="usableCart.length">
                <div class="swipeItemWrp">
                    <!-- @click="removeMeal({ show: true, cartItem: item })" -->
                    <div
                        v-for="(item, index) in usableCart"
                        :key="item.mealId + '-' + (item.specifications ? item.specifications.id : 'default') + '-' + item.addTime + '-' + item.paymentCurrency"
                        :class="[{ swipeItem: index == 0 }, { lastItem: index == usableCart.length - 1 }]"
                    >
                        <ShopItem
                            :ref="'ShopItem' + index"
                            :cartItem="item"
                            :show="show"
                            :needless="merchantInfo.itemNoteEnable"
                            :isZeroTax="false"
                            :showPic="false"
                            :showLiner="index !== usableCart.length - 1"
                            @remarkBtn="remarkBtn"
                            @numberChange="numberChange"
                            @minusClick="minusClick"
                            @toDetail="toDetail(item)"
                            @delete="removeMeal"
                            @showToast="showToastFun"
                        ></ShopItem>
                    </div>
                </div>
            </template>
        </div>
        <div v-if="!cart.length" style="text-align: center; margin-top: 150px;">
            <img src="@/assets/images/shopping/cart_empty.png" alt="empty cart" style="width: 90px; height: 90px;" />
            <p style="color: #999; margin-top: 10px;">{{ $t('noDishesAvailable') }}</p>
        </div>
        <!-- 提示对话框 -->
        <DialogDodal ref="DialogDodal" :confirmBtnText="$t('confirm')" :cancelBtnText="$t('cancel')" @confirm="confirmRemove" @close="closeRemove">{{ $t('confirmDeleteDish') }}</DialogDodal>
        <DialogDodal
            ref="RemoveDodal"
            id="clearModals"
            class="clearModals"
            :style="clearStyle"
            :confirmBtnText="$t('confirm')"
            :cancelBtnText="$t('cancel')"
            @confirm="clearCart(), ($refs.RemoveDodal.visible = false), $emit('clearCart')"
        >
            {{ $t('confirmClearCart') }}
        </DialogDodal>
        <!-- 餐品发生变动弹框 -->
        <ChangeModal ref="ChangeModal" />
        <!--  餐品不在可售时间弹框  -->
        <NonSaleTimeModal ref="NonSaleTimeModal" :list="nonSaleTimeMenuList"></NonSaleTimeModal>
        <!-- 不在营业时间弹框 -->
        <Popup v-model:show="popupShow" />
        <!-- 休息中弹框 -->
        <RestingPopup v-model:show="restingPopupShow"></RestingPopup>
        <CartModal ref="CartModal" @confirm="toRepast"></CartModal>
        <!-- 提醒选择地址弹框 -->
        <AddresModal ref="noAddresModal" @confirm="toAddres"></AddresModal>
        <AddresModal ref="exceedAddresModal" @confirm="toAddres">{{ $t('deliveryAddressOutOfRange') }}</AddresModal>
        <!-- 底部结算区域 -->
        <ShopFooter v-if="cart.length" :totalPrice="totalCartMoney" :orderMode="orderMode" @submit="gotoResult" @clear="clickClear">
            {{ $t('proceedToCheckout') }}
        </ShopFooter>
        <!-- 备注 -->
        <RemarkModal class="remarkModals" ref="RemarkModal" :quickTabList="newQuickTabList" @BtnFun="updateCart"></RemarkModal>
        <!-- 就餐方式菜单 -->
        <div v-if="showOption" class="u-overlay" @click.self="showOption = false">
            <div class="action-sheet">
                <div v-for="(item, idx) in diningStyleVO" :key="idx" class="action-sheet-item" @click="changeOrderMethod(item); showOption = false">
                    {{ $t(item.name) || item.name }}
                </div>
                <div class="action-sheet-cancel" @click="showOption = false">{{ $t('cancel') }}</div>
            </div>
        </div>
        <!-- 登录信息超时弹窗 -->
        <LoginTimeoutModal />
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
import ShopFooter from './components/Footer.vue';
import ChangeModal from './components/ChangeModal.vue';
import Popup from '@/pos/order/components/Popup.vue';
import AddMealButton from './components/AddMealButton.vue';
import { showLoadingToast, closeToast } from 'vant';
import { onlineOrderDistanceCheck } from '@/api/modules/address.js';
import AddresModal from './components/AddresModal.vue';
import onlineOrderSwitchMixin from '@/mixins/onlineOrderSwitchMixin';
import RestingPopup from '@/pos/home/components/RestingPopup.vue';
import updateCartMixin from '@/mixins/updateCartMixin';
import NonSaleTimeModal from '@/pos/cart/components/NonSaleTimeModal.vue';
import { online_checkout } from '@/api/modules/order';
import dayjs from 'dayjs';
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore';
dayjs.extend(isSameOrBefore);
import { intlDateTimeFormat, zoneDate } from '@/utils/time.js';
import ShopItem from './components/ShopItem.vue';
import DialogDodal from '@/components/DialogModal/DialogModal.vue';
import CartModal from '@/components/CartModal/CartModal.vue';
import RemarkModal from '@/components/RemarkModal/RemarkModal.vue';
import LoginTimeoutModal from '@/components/LoginTimeoutModal/LoginTimeoutModal.vue';
import { identical } from '@/utils/index.js';
import { getRecommendMeal } from '@/api/modules/meal';
import { useMainStore } from '@/store'
import { useMerchaStore } from '@/store/mercha'
import { useGlobalStore } from '@/store/global'
import { useAddressStore } from '@/store/address'
export default {
    components: {
        NonSaleTimeModal,
        RestingPopup,
        ShopFooter,
        ChangeModal,
        AddresModal,
        Popup,
        AddMealButton,
        ShopItem,
        DialogDodal,
        CartModal,
        RemarkModal,
        LoginTimeoutModal
    },
    props: {
        tarBar: {
            type: Boolean,
            default: true
        },
        //显示返回按钮
        showGoBack: {
            type: Boolean,
            default: false
        }
    },
    mixins: [onlineOrderSwitchMixin, updateCartMixin],
    data() {
        return {
            modeVisible: false,
            modeOption: [],
            dropdownStyle: 'width: 110px;',
            channelOrderingId: '',
            // 控制弹框显示
            show: false,
            // 需要移除的id
            removeId: 0,
            // 需要更新备注的id
            remarkId: 0,
            // 取餐方式id
            orderId: 2,
            // 是否显示选项框
            showOption: false,
            // 最低配送金额
            minDeliveryAmount: 0,
            // 控制不在营业时间弹框显示
            popupShow: false,
            random: 0,
            //  休息中弹框
            restingPopupShow: false,
            clearStyle: {},
            firstOpen: {
                clear: 0,
                remark: 0
            },
            enablePtsRedemption: false,
            showToast: false,
            maskClickAble: true,
            newCartItem: {}
        };
    },
    computed: {
        merchantInfo() { return useMainStore().merchantInfo },
        cart() { return useMainStore().cart },
        userInfo() { return useMainStore().userInfo },
        isLogin() { return useMainStore().isLogin },
        isPointsSwitch() { return useMainStore().isPointsSwitch },
        integralSettings() { return useMainStore().integralSettings },
        takeoutTime() { return useMerchaStore().takeoutTime },
        expectedPickupTime() { return useMerchaStore().expectedPickupTime },
        quickTabsList() { return useGlobalStore().quickTabsList },
        upsellSwitch() { return useGlobalStore().upsellSwitch },
        upsellTime() { return useGlobalStore().upsellTime },
        diningStyleVO() { return useMainStore().diningStyleVO },
        availablePoints() { return useMainStore().availablePoints },
        deliverySetting() { return useMainStore().deliverySetting },
        appointmentTime() { return useMainStore().appointmentTime },
        orderMode() { return useMainStore().orderMode },
        deliveryAddress() { return useMainStore().deliveryAddress },
        usableCart() { return useMainStore().usableCart },
        totalCartMoney() { return useMainStore().totalCartMoney },
        presenTime() { return useMainStore().presenTime },
        cartTotal() { return useMainStore().cartTotal },
        isOpeningHours() { return useMainStore().isOpeningHours },
        option() {
            return [
                {
                    text: this.$t('delete'),
                    style: {
                        backgroundColor: '#f56c6c',
                        height: '90%'
                    }
                }
            ];
        },
        appointment() {
            let value;
            let time = this.appointmentTime ? this.appointmentTime : this.presenTime;
            if (time) {
                value = intlDateTimeFormat({ timestamp: time, format: 'MM/DD hh:mm A' });
            } else {
                value = this.$t('immediate');
            }
            return value;
        },
        isBringMeal() {
            return !+this.merchantInfo.orderAheadEnable;
        },
        newQuickTabList() {
            return this.quickTabsList;
        },
        totalPoints() {
            return this.userInfo.totalPoints;
        },
        newIsPointsSwitch: {
            get() {
                return this.isPointsSwitch;
            },
            set(value) {
                useMainStore().setPointsSwitchStatus(value, () => {
                    //刷新购物车
                    useMainStore().refreshCart()
                });
            }
        },
        showPoint() {
            return this.integralSettings.pointsEnable;
        },
        havePointMeal() {
            return this.usableCart.some((item) => item.point);
        }
    },
    watch: {
        cartTotal(newVal, oldVal) {
            // 购物车有数量调用生成角标方法 没有数量调用移除角标方法
            this.isCartTotal();
        },
        usableCart() {
            // 更新swipe-action中key值，防止其他页面添加购物车的商品无法滑动的问题
            this.random = Math.random();
        }
    },
    beforeRouteEnter(to, from, next) {
        next((vm) => {});
    },
    mounted() {
        this.init();
    },
    activated() {},
    // 底部导航栏点击事件
    /* TODO: onTabItemTap not available in Vue 3 SPA */
    onTabItemTap(e) {
        this.$gtagFun('type_TabShop');
    },
    methods: {
        removeCart(...args) { return useMainStore().removeCart(...args) },
        renewalCart(...args) { return useMainStore().renewalCart(...args) },
        clearCart(...args) { return useMainStore().clearCart(...args) },
        setCartToStorage(...args) { return useMainStore().setCartToStorage(...args) },
        mergeDuplicates(...args) { return useMainStore().mergeDuplicates(...args) },
        setOrderMode(...args) { return useMerchaStore().setOrderMode(...args) },
        getUserDetail(...args) { return useMainStore().getUserDetail(...args) },
        getOnlineSetting(...args) { return useMerchaStore().getOnlineSetting(...args) },
        overlay() {
            this.showToast = false;
        },
        close() {
            this.showToast = false;
        },
        showToastFun(item) {
            this.showToast = true;
            this.newCartItem = item;
        },
        //初始化
        init() {
            // Promise.allSettled([ this.getOnlineSetting()]);
            this.isCartTotal();
        },
        remarkBtn(id) {
            this.remarkId = id;
            this.$refs['RemarkModal'].remark = id.note;
            this.$refs['RemarkModal'].visible = true;
        },
        // 跳转到更换点餐页
        toRepast() {
            this.$gtagFun('type_CartToRepast');
            this.$router.push('/pos/repast/repast');
        },
        // 跳转到选择地址页
        toAddres() {
            this.$router.push({
                path: '/pos/address/index',
                query: {
                    select: 2
                }
            });
        },
        // 刷新购物车
        async refreshCart() {
            try {
                let data = await this.disposeData(this.cart);

                await this.clickSettle(data);
            } catch (e) {
                //TODO handle the exception
            }
        },
        // 处理购物车数据
        async disposeData(orderItemList) {
            orderItemList.map((item) => {
                item.pointToMealId = item.ptmId;
            });
            // 处理数据
            let data = {
                merchantId: this.merchantInfo.merchantId,
                orderItemList,
                orderType: this.orderMode,
                pointRedeem: false,
                tipAmount: 0,
                tipPercent: 0,
                tipType: 0,
                mobile: this.userInfo.mobile ? this.userInfo.mobile : '',
                userId: this.userInfo.id ? this.userInfo.id : '',
                username: this.userInfo.username ? this.userInfo.username : ''
            };
            // 就餐方式为外卖
            if (this.orderMode === 2) {
                if (!this.deliveryAddress.mapDetail) {
                    this.$refs['noAddresModal'].visible = true;
                    return Promise.reject();
                }
                // 校验地址是否在配送范围内
                if (await this.getonlineOrderDistanceCheck(this.deliveryAddress.mapDetail)) {
                    this.$refs['exceedAddresModal'].visible = true;
                    return Promise.reject();
                }
                // 提取出地址信息
                const { mapDetail, buildingName, floor } = this.deliveryAddress;
                data.addr = mapDetail + floor + buildingName;
            }
            // 开启预约点餐
            if (this.merchantInfo.orderAheadEnable) {
                // 存在营业时间进行赋值操作
                if (this.appointmentTime) {
                    data.appointmentTime = this.appointmentTime;
                }
                // 需要减去的分钟
                let minute;
                // 外卖需要减去地址的配送时间
                if (this.orderMode === 2) {
                    minute = this.takeoutTime;
                } else {
                    // 不是外卖只减去订单配送时间
                    minute = this.expectedPickupTime;
                }
                let date = dayjs(this.appointmentTime).subtract(minute, 'minute');
                // 判断营业时间是否存在 并且预约时间不能在当前时间之前
                if (this.appointmentTime && !dayjs().isSameOrBefore(date)) {
                    this.$nextTick(() => {
                        this.$refs.CartModal.visible = true;
                    });
                    return Promise.reject();
                }
            }
            return data;
        },
        // 校验购物车
        async clickSettle(data) {
            showLoadingToast({ message: this.$t('loading'), forbidClick: true, duration: 0, zIndex: 99999 });
            // 封装promise
            return new Promise(async (resolve, reject) => {
                try {
                    const res = await online_checkout(data);
                    // 购物车检查通过返回请求成功数据

                    if (res.code === '200') {
                        // 合并服务端的最新数据
                        this.updateMenu(res.data.mealStatusVO.mealItemVOList);
                        resolve(res);
                    }
                    // 10001 购物车发生变动
                    if (res.code === '10001') {
                        if (this.isLogin) {
                            this.getUserDetail();
                        }
                        this.$refs['ChangeModal'].visible = true;
                        // 遍历查找出需要更新的数据
                        const changeArr = JSON.parse(res.data);

                        await this.filterAndSetCart(changeArr);
                        // 合并服务端的最新数据
                        this.updateMenu(changeArr);
                        // 返回失败
                        reject(res);
                    }
                } catch (e) {
                    // 报错返回失败
                    reject(e);
                } finally {
                    closeToast();
                }
            }).finally(() => {
                closeToast();
            });
        },
        // 判断预约时间是否符合条件
        isOrderTimeValid() {
            const { pauseBusinessType, recoverBusinessTime } = this.merchantInfo;
            // 判断是否为暂停半小时或暂停一天
            const isPauseType2or3 = pauseBusinessType === 2 || pauseBusinessType === 3;
            const isAfterAppointmentTime = this.appointmentTime && dayjs().isAfter(this.appointmentTime);

            // 是否为暂停营业
            if (pauseBusinessType === 1) {
                this.restingPopupShow = true;
                return false;
            }

            // 不在营业时间，没有选择预约时间，或者当前时间超过预约时间
            if ((!this.isOpeningHours && !this.appointmentTime) || isAfterAppointmentTime) {
                this.popupShow = true;
                return false;
            }

            // 判断是否为暂停半小时或暂停一天
            if (isPauseType2or3) {
                // 如果在恢复营业之前，提示预约时间无效
                if (this.appointmentTime && dayjs(this.appointmentTime).isBefore(recoverBusinessTime)) {
                    this.popupShow = true;
                    return false;
                }
            }

            return true;
        },

        // 去结算
        async gotoResult() {
            this.$gtagFun('type_CartToSettle');
            try {
                if (!this.isOrderTimeValid()) {
                    return;
                }

                if (this.usableCart.length === 0) {
                    this.$toast(this.$t('addDish'));
                    return;
                }
                // 获取购物车参数
                let data = await this.disposeData(this.usableCart);
                // 调用购物车接口

                const res = await this.clickSettle(data);
                if (res.code == 200) {
                    // 将参数存入本地
                    sessionStorage.setItem('orderParams', JSON.stringify(res.data));
                    this.$emit('closeCart');
                    setTimeout(async () => {
                        let url = '/pos/confirm/index';
                        if (this.upsellSwitch?.ooEnable && this.upsellSwitch?.ooCheckoutBefore && this.upsellSwitch?.enable) {
                            const params = {
                                merchantId: this.merchantInfo.merchantId,
                                mealList: this.usableCart.map((item) => item.mealId),
                                channelOrderingId: this.orderMode,
                                showType: 1
                            };
                            const dataRes = await getRecommendMeal(params);
                            if (dataRes.data.length) {
                                if (this.upsellTime) {
                                    //如果是同一天的话，就跳到确认订单页
                                    if (!zoneDate({ timestamp: this.upsellTime }).isSame(zoneDate(), 'day')) {
                                        useGlobalStore().setUpsellTime(zoneDate().valueOf());
                                        url = '/pos/confirm/upsell';
                                    }
                                } else {
                                    useGlobalStore().setUpsellTime(zoneDate().valueOf());
                                    url = '/pos/confirm/upsell';
                                }
                            } else {
                                url = '/pos/confirm/index';
                            }
                        } else {
                            url = '/pos/confirm/index';
                        }
                        this.$router.push(url);
                    }, 500);
                }
            } catch (e) {
                //TODO handle the exception
                console.log('error');
            }
        },
        // 清空购物车函数
        clickClear() {
            this.$gtagFun('type_ClearCart');
            this.$refs.RemoveDodal.visible = true;
        },
        // 提货类型选择器点击函数
        changeOrderMethod(e) {
            // 提取出对应的 id 用于筛选餐品
            this.orderId = e.id;
            // 修改vuex中的就餐方式
            this.setOrderMode(e.id);
        },
        // 点击餐品加号触发的函数
        numberChange(good) {
            this.$gtagFun('type_ChangeCartMealNum');
            // 调用vuex更新购物车元素的方法
            let bogoNum = this.getBogoNum(good);
            const num = Math.floor(good.quantity / 2);
            if (good.getOneOrderItemDTO && good.getOneOrderItemDTO.bogoSettingId) {
                good.getOneOrderItemDTO.quantity = num > good.bogoMax - bogoNum ? good.bogoMax - bogoNum : num;
            }
            this.renewalCart(good);
        },
        // 点击餐品减号号触发的函数
        minusClick(good) {
            this.$gtagFun('type_ChangeCartMealNum');
            let bogoNum = this.getBogoNum(good);
            const num = Math.floor(good.quantity / 2);
            if (good.getOneOrderItemDTO && good.getOneOrderItemDTO.bogoSettingId) {
                good.getOneOrderItemDTO.quantity = num > good.bogoMax - bogoNum ? good.bogoMax - bogoNum : num;
            }
            this.renewalCart(good);
        },

        // 跳转到餐品详情页
        toDetail(item) {
            this.$gtagFun('type_CartToMealDetail');
            this.$emit('closeCart');
            this.$router.push({
                path: item.spendRewardEnable ? '/pos/freeMealDetail/index' : '/pos/mealDetail/index',
                query: {
                    isUpdate: true,
                    isPointMeal: item.paymentCurrency == 2,
                    isCart: true
                }
            });
        },

        /**
         * 删除餐品
         */
        removeMeal(e) {
            if (e.quantity === 0) {
                //餐品数量减到0
                this.$gtagFun('type_ReduceCartMeal');
            } else {
                //左滑删除餐品
                this.$gtagFun('type_DeleteCartMeal');
            }
            this.show = e.show;
            this.$refs['DialogDodal'].visible = e.show;
            this.removeId = e.cartItem;
        },
        // 点击确认按钮触发的函数
        confirmRemove() {
            this.$gtagFun('type_ConfirmDelCartMeal');
            // 关闭弹框
            this.$refs['DialogDodal'].visible = false;
            // 调用vuex同步方法移除对于的餐品
            this.removeCart(this.removeId);
        },
        // 取消删除
        closeRemove() {
            this.show = false;
        },
        // 备注确认后更新指定元素
        updateCart(remark) {
            this.remarkId.note = remark;
            // 调用vuex中更新元素方法
            this.renewalCart(this.remarkId);
        },
        isCartTotal() {
            // this.cartTotal ? setCartMark(this.cartTotal) : removeCartMark();
        },
        // 校验外卖地址距离
        getonlineOrderDistanceCheck(userAddr) {
            return new Promise(async (resolve, reject) => {
                try {
                    const data = {
                        merchantId: this.merchantInfo.merchantId,
                        userAddr
                    };
                    const res = await onlineOrderDistanceCheck(data);
                    // 如果不满足条件返回true
                    if (res.code == 500) {
                        resolve(true);
                    }
                    resolve(false);
                } catch (error) {}
            });
        },
        closedModel() {
            this.$emit('closeCart');
        },
        // 合并重复商品
        mergeDuplicateItems(changeArr) {
            const mergedItems = [];

            changeArr.forEach((item) => {
                // 查找是否已存在相同的商品
                const existingItem = mergedItems.find((mergedItem) => {
                    return identical(item, mergedItem);
                });

                if (existingItem) {
                    // 如果找到相同商品，累加orderNum
                    existingItem.orderNum = (existingItem.orderNum || 0) + (item.orderNum || 0);
                } else {
                    // 如果没有找到相同商品，直接添加
                    mergedItems.push({ ...item });
                }
            });

            return mergedItems;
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
    border-bottom: 0.5px solid #e6e6e6;
}

.navbar {
    &--content {
        width: 100%;
        height: 60px;
        padding: 10px 15px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        background-color: #ffffff;
        border-radius: 15px 15px 0 0;
        font-size: 18px;
        line-height: 22px;
        color: #333333;
        font-weight: 500;
        box-sizing: border-box;

        &--left {
            display: flex;

            .minOrderAmount {
                margin-left: 15px;
            }
        }

        .closed {
            width: 24px;
            height: 24px;
        }
    }

    &--emptyBtn {
        color: #ff3a3a;
        font-size: 14px;
        font-weight: 500;
        line-height: 18px;
        margin-left: auto;
    }
}

.shop {
    position: relative;
    height: 520px;
    background-color: #f5f5f8;
    border-radius: 15px 15px 0 0;

    &--contentWrp {
        width: inherit;
        padding: 0 10px 20px 10px;
        box-sizing: border-box;
        margin-top: 10px;
        height: 310px;
        overflow: auto;
        .swipeItemWrp{
            border-radius: 15px;
            overflow: hidden;
        }

        .swipeItem {
            border-top-left-radius: 15px;
            border-top-right-radius: 15px;
        }

        .lastItem {
            border-bottom-left-radius: 15px;
            border-bottom-right-radius: 15px;
        }

        &-unavailableTitle {
            font-size: 16px;
            font-weight: 500;
            color: #666666;
            margin: 20px 0 10px;
        }

        &--unavailableWrp {
            box-sizing: border-box;
        }
    }
}

.points-box {
    padding: 10px 15px;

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

// .clearModals {
//     top:-20% !important;
// }

// .remarkModals {
//     top:-20% !important;
// }
:deep(.u-swipe-action-item__right__button) {
    background-color: #ffffff;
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

.action-sheet {
    position: fixed; bottom: 0; left: 0; right: 0; background: #fff; border-radius: 16px 16px 0 0; padding-bottom: env(safe-area-inset-bottom);
    .action-sheet-item {
        text-align: center; padding: 15px; font-size: 16px; border-bottom: 1px solid #f0f0f0; cursor: pointer;
        &:active { background: #f5f5f5; }
    }
    .action-sheet-cancel {
        text-align: center; padding: 15px; font-size: 16px; color: #999; cursor: pointer; margin-top: 8px; border-top: 8px solid #f5f5f5;
    }
}
</style>
