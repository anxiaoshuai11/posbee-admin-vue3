<template>
    <div class="order" @click.stop>
        <NavBar ref="navbar" :showStore="true" :isGoBack="false" class="navbar" :showLang="true" :isBackIcon="false" :title="$t('order')"></NavBar>
        <HomeHeader page="home" :merchantDetail="merchantDetail"></HomeHeader>
        <div class="sticky-wrapper" ref="stickyWrapper" style="position: sticky; top: 0; z-index: 900; background-color: #ffffff; border-bottom: 1px solid #dddde0;">
            <div class="sticky" ref="sticky">
                <div class="order--mealChoice">
                    <div class="dineInAction" @click="backNumSelect">
                        <div class="dineInAction--mealicon">
                            <img class="image" src="../../assets/images/home/dineIn_blue.png" alt="button icon" />
                            <a href="javascript:void(0);" aria-label="Dining Options">
                                <div class="dineInAction--mealicon--name">{{ dineInName }}</div>
                                <div class="text">{{ seatNum }}-{{ num }}{{ $t('people') }}</div>
                            </a>
                        </div>
                        <div class="dineInAction--righticon">
                            <img class="image" src="@/assets/images/common/icon_right_blue.png" alt="icon right" />
                        </div>
                    </div>
                </div>
                <div class="sticky--menuSearchWrp">
                    <div class="sticky--tabsWrp-menuBtn" @click.stop="openFirstMenuOption">
                        <a href="javascript:void(0);" class="image" aria-label="menu">
                            <img class="image" src="@/assets/images/common/icon_tabs_menu_normal.png" alt="tab icon" />
                        </a>
                    </div>
                    <div class="menu-tabs" v-if="menuTabs.length > 0">
                        <div class="menu-tab-item" v-for="(tab, index) in menuTabs" :key="index" :class="{ active: index === menuTabsActive }" @click="firstMenuChange(index)">
                            <a href="javascript:void(0);" role="button" style="font-weight: bolder" :style="index == menuTabsActive ? 'color: #7469F4' : ''">{{ tab }}</a>
                        </div>
                    </div>
                    <div class="sticky--tabsWrp-menuBtn" v-if="!previewUrlParams.menuPreview">
                        <a href="javascript:void(0);" class="sticky--menuSearchWrp-search" aria-label="search" @click="toSearchPage">
                            <img class="sticky--menuSearchWrp-search" src="@/assets/images/common/icon_search_normal.png" alt="search icon" />
                        </a>
                    </div>
                </div>
                <div class="sticky--tabsWrp">
                    <div class="sub-menu-tabs">
                        <div class="tableTitle" v-for="(sub, index) in subMenuList" :key="index" :class="index == currentActive ? 'active-tab' : ''" @click="changeTabFun(index)" style="font-weight: bolder">{{ sub }}</div>
                    </div>
                </div>
            </div>
        </div>
        <div class="meal-group">
            <div class="meal-grouping" v-for="item in mealArr" :key="item.id" ref="mealGrouping">
                <div class="meal-group-title" @click="toggleCollapse(item.id)">
                    <div class="title" :style="{ marginBottom: item.description ? '5px' : '10px' }">
                        {{ item.name }}
                        <span v-if="item.onlineMealVOList && item.onlineMealVOList.length" class="span">({{ item.onlineMealVOList.length }})</span>
                    </div>
                    <div v-if="item.description" class="desc">{{ item.description }}</div>
                    <div v-if="collapseList.includes(item.id)" class="liner"></div>
                </div>
                <div v-if="collapseList.includes(item.id)" class="container">
                    <div class="meal-list-container">
                        <Meal v-for="(meal, index) in item.onlineMealVOList" :key="index" :MealInfo="meal" @click="toDetailPage(meal)" :showBorder="index == item.onlineMealVOList.length - 1" :style="{ opacity: (isOnlineOrderTimeEnable || orderAheadEnable) && !currentMenuIsBusiness() && sellOut(meal) ? 1 : 0.5 }"></Meal>
                    </div>
                </div>
            </div>
            <div class="safe"><Safe /></div>
        </div>
        <div v-if="cartModalVisible" class="popup-overlay" @click.self="closeCart">
            <div class="cart">
                <CartModal @closeCart="closeCart" @showQrOutsideModal="showQrOutsideModal" :key="random" />
            </div>
        </div>
        <div v-if="mealDetailVisible" class="popup-overlay" @click.self="closeShopItemShow">
            <div class="mealDetail">
                <img class="closeIcon" v-if="mealData.pic" src="../../assets/images/common/image_close.svg" @click="closeShopItemShow" />
                <MealDetail @closeCart="closeShopItemShow" paddingBottom="345px" type="cart" :cartData="mealData" :key="shopItemRandom" />
            </div>
        </div>
        <ShopFooter v-if="isOnlineOrderTimeEnable || orderAheadEnable" @goCart="goCart"></ShopFooter>
        <RestingPopup v-model:show="restingPopupShow"></RestingPopup>
        <MenuPickerPopup ref="MenuPickerPopup" :menuList="menuList" :activeFirst="menuTabsActive" :activeSub="currentActive" @clickSubTitle="changeFirstMenu"></MenuPickerPopup>
        <LoginTimeoutModal />
        <QrOutsideModal :visible="qrOutsideModalVisible" @close="qrOutsideModalVisible = false" />
    </div>
</template>

<script>
import { get_meal_list, get_meal_preview_list } from '@/api/modules/meal.js';
import { get_first_menu_list, get_first_preview_menu_list } from '@/api/modules/menu.js';
import RestingPopup from '@/pos/home/components/RestingPopup.vue';
import { showLoadingToast, closeToast } from 'vant';
import { useMainStore } from '@/store';
import { useSettingStore } from '@/store/setting';
import { useMerchaStore } from '@/store/mercha';
import { useGlobalStore } from '@/store/global';
import { useLanguageStore } from '@/store/language';
import ShopFooter from './components/Footer.vue';
import Meal from './components/Meal.vue';
import MenuPickerPopup from './components/MenuPickerPopup.vue';
import HomeHeader from './components/HomeHeaders.vue';
import CartModal from '@/dineIn/cart/cart.vue';
import { setDateToToday } from '@/utils/time';
import { cart_get } from '@/api/modules/cart.js';
import Overlay from './components/overlay.vue';
import Liner from '@/components/Liner/Liner.vue';
import Safe from '@/components/safe/index.vue';
import MealDetail from '../mealDetail/index.vue';
import { zoneDate } from '@/utils/time.js';
import dayjs from 'dayjs';
import QrOutsideModal from '@/components/QrOutsideModal/index.vue';

export default {
    components: { RestingPopup, Meal, ShopFooter, MenuPickerPopup, HomeHeader, CartModal, Overlay, Liner, Safe, MealDetail, QrOutsideModal },
    data() {
        return {
            title: '', menuTabsActive: 0, currentActive: 0, subMenuList: [], mealArr: [], menuId: 0,
            menuList: [], selectFirstMenu: { name: '', id: 0 },
            menuParam: { merchantId: '', channelOrderingId: '' },
            stopPageScroll: false, restingPopupShow: false, offsetTop: 0, menuListDom: [],
            collapseList: [], cartShow: false, random: 'cartModel', isFreshMeal: false,
            goodData: { addTime: 0, mealId: 0, menuId: 0, menuMealId: 0, merchantId: 0, channelOrderingId: 0, modifierDTOList: [], name: '', note: '', price: '', quantity: '', specificationId: null, specifications: {}, image: '', totalPrice: 0, mealStatus: 0, channelIds: [] },
            img: 0, options: null, shopItemShow: false, mealData: {}, shopItemRandom: 'shopItemRandom',
            qrOutsideModalVisible: false, cartModalVisible: false, mealDetailVisible: false,
            scrollHandler: null, debounceTimer: null
        };
    },
    computed: {
        merchantInfo() { return useMainStore().merchantInfo; },
        cart() { return useMainStore().cart; },
        isLogin() { return useMainStore().isLogin; },
        functionSwitch() { return useSettingStore().functionSwitch; },
        menuSetting() { return useSettingStore().menuSetting; },
        previewUrlParams() { return useMerchaStore().previewUrlParams; },
        mId() { return useMerchaStore().mId; },
        seatNum() { return useGlobalStore().seatNum; },
        num() { return useGlobalStore().num; },
        seatId() { return useGlobalStore().seatId; },
        languageDiningList() { return useLanguageStore().languageDiningList; },
        merchantDetail() { return useMainStore().merchantDetail; },
        orderMode() { return useMainStore().orderMode; },
        appointmentTime() { return useMainStore().appointmentTime; },
        usableCart() { return useMainStore().usableCart; },
        lang() { return useMainStore().lang; },
        isOpeningHours() { return useMainStore().isOpeningHours; },
        orderImage() { return this.merchantInfo.orderPageImg ?? ''; },
        menuTabs() { return this.menuList.map((item) => item.name); },
        isOnlineOrderTimeEnable() { return this.merchantInfo?.onlineOrderTimeEnable; },
        orderAheadEnable() { return this.merchantInfo?.orderAheadEnable; },
        dineInName() {
            let name = this.languageDiningList ? this.languageDiningList.filter((item) => item.id == 14) : [];
            return name.length > 0 ? name[0].name : null;
        }
    },
    watch: {
        lang() { this.initMenuAndMeal(); },
        merchantInfo(newVal) {
            if (newVal.merchantId) {
                if (this.options?.menuPreview) {
                    this.title = this.$t('menuPreview');
                    useMerchaStore().setPreviewUrlParams(this.options);
                    useLanguageStore().getLanguageDetailDingStyle(this.options);
                }
                if (!this.options?.showCart) { this.initData(this.options); if (this.isLogin) { this.getCart(); } }
            }
        }
    },
    mounted() {
        this.title = this.$t('order');
        this.options = this.$route.query;
        if (this.options.showCart) { this.cartModalVisible = true; this.initData(this.options); if (this.isLogin) { this.getCart(); } }
        useSettingStore().getMerchantFunction();
        useMerchaStore().getOnlineSetting();
        useGlobalStore().setIsInOrder(true);
        this.random = Math.random();
        this.scrollHandler = (e) => {
            clearTimeout(this.debounceTimer);
            this.debounceTimer = setTimeout(() => { this.stopPageScroll = false; }, 300);
            this.handleScroll({ scrollTop: window.scrollY || document.documentElement.scrollTop });
        };
        window.addEventListener('scroll', this.scrollHandler);
    },
    beforeUnmount() {
        if (this.scrollHandler) window.removeEventListener('scroll', this.scrollHandler);
    },
    methods: {
        toggleCollapse(id) {
            const idx = this.collapseList.indexOf(id);
            if (idx > -1) { this.collapseList.splice(idx, 1); } else { this.collapseList.push(id); }
            this.initMenuLayout(800);
        },
        toSearchPage() {
            const { channelOrderingId, merchantId } = this.menuParam;
            this.$router.push({ path: '/dineIn/search/index', query: { channelOrderingId, merchantId } });
        },
        toDetailPage(item) {
            if (!this.sellOut(item)) return;
            if (!this.isOnlineOrderTimeEnable && !this.orderAheadEnable) return;
            if (this.functionSwitch?.merchantOnlineOrdering === 0) { this.restingPopupShow = true; return; }
            if (this.currentMenuIsBusiness()) { 
                this.$toast(this.$t('menuItem.unavailableSalePeriod', {xx: this.menuTabs[this.menuTabsActive]})); 
                return; 
            }
            if (this.selectFirstMenu.menuType === 4 && this.merchantInfo.orderAheadEnable !== 1) return;
            const { id, menuId, menuType, assId } = item;
            const data = { mealId: id, menuId, menuMealId: assId, ...this.menuParam, menuType };
            this.mealData = { data, isUpdate: false, pic: item.image };
            this.shopItemRandom = 'shopItemRandom' + Math.random();
            this.shopItemShow = true;
            this.mealDetailVisible = true;
        },
        currentMenuIsBusiness() {
            const currentMenu = this.menuList[this.menuTabsActive];
            if (!currentMenu) return;
            if (currentMenu.salesTimeType === 1) return false;
            let salesTime = JSON.parse(currentMenu.salesTime);
            let appointmentTime = zoneDate();
            if (this.appointmentTime) { appointmentTime = zoneDate({ timestamp: this.appointmentTime }); }
            let business = [];
            if (salesTime.availableType === 1) {
                business = salesTime.list;
                business.map((item) => { item.startTime = this.setOtherTimeToToday(item.startTime).valueOf(); item.endTime = this.setOtherTimeToToday(item.endTime).valueOf(); });
                return !business.some((item) => appointmentTime.isBetween(item.startTime, item.endTime) || appointmentTime.add(1, 'day').isBetween(item.startTime, item.endTime));
            } else {
                const lastDayNum = appointmentTime.isoWeekday() - 1 == 0 ? 7 : appointmentTime.isoWeekday() - 1;
                business = salesTime.list.filter((item) => item.dayNum === appointmentTime.isoWeekday() || item.dayNum === lastDayNum);
                business = business.map((item) => { item.startTime = this.setOtherTimeToToday(item.startTime).add(item.endTimeIsNext ? -1 : 0, 'day').valueOf(); item.endTime = this.setOtherTimeToToday(item.endTime).add(item.endTimeIsNext ? -1 : 0, 'day').valueOf(); return item; });
                return !business.some((item) => appointmentTime.isBetween(item.startTime, item.endTime));
            }
        },
        setOtherTimeToToday(timestamp) {
            let timeZoneName = useMainStore().merchantInfo.merchantDetail?.timeZoneName;
            const time = dayjs(timestamp).tz(timeZoneName);
            const day = time.format('YYYY-MM-DD');
            const targetHour = time.hour();
            const targetMinute = time.minute();
            const targetSecond = time.second();
            return day == '2024-06-07' ? zoneDate().add(1, 'day').hour(targetHour).minute(targetMinute).second(targetSecond) : zoneDate().hour(targetHour).minute(targetMinute).second(targetSecond);
        },
        changeTabFun(index) {
            this.currentActive = index;
            this.stopPageScroll = true;
            setTimeout(() => {
                if (this.menuListDom[index]) { window.scrollTo({ top: this.menuListDom[index].top - this.offsetTop - 20, behavior: 'smooth' }); }
            }, 200);
        },
        handleScroll(e) {
            if (this.stopPageScroll) return;
            const scrollTop = e.scrollTop;
            for (let i = 0; i < this.menuListDom.length; i++) {
                const item = this.menuListDom[i];
                const offsetTop = item.top - this.offsetTop - 40;
                if (offsetTop <= scrollTop && scrollTop < offsetTop + item.height) { this.currentActive = i; break; }
            }
        },
        async changeFirstMenu(firstIndex, subIndex) {
            if (this.menuTabsActive !== firstIndex) { this.menuTabsActive = firstIndex; await this.firstMenuChange(firstIndex); }
            showLoadingToast({ message: this.$t('loading'), forbidClick: true, duration: 0 });
            let timer = setInterval(() => {
                if (!this.isFreshMeal) { this.changeTabFun(subIndex); closeToast(); clearInterval(timer); }
            }, 100);
        },
        async firstMenuChange(index) {
            window.scrollTo({ top: 0, behavior: 'smooth' });
            this.selectFirstMenu = this.menuList[index];
            const { id, menuType } = this.selectFirstMenu;
            await this.getMealList(id, menuType);
            this.currentActive = 0;
        },
        initMenuLayout(time) {
            this.$nextTick(() => {
                this.offsetTop = this.getOffsetTop();
                this.initMenuDomList(time);
                closeToast();
            });
        },
        openFirstMenuOption() { this.$refs.MenuPickerPopup.visible = true; },
        goCart() { this.cartModalVisible = true; },
        getOffsetTop() {
            const stickyEl = this.$refs.sticky;
            const navbarEl = this.$refs.navbar?.$el;
            if (stickyEl && navbarEl) { return stickyEl.offsetHeight + navbarEl.offsetHeight; }
            return 0;
        },
        async initMenuAndMeal() {
            showLoadingToast({ message: this.$t('loading'), forbidClick: true, duration: 0 });
            try {
                await this.getFirstMenuList();
                this.selectFirstMenu = this.menuList[this.menuTabsActive];
                const { id, menuType } = this.selectFirstMenu;
                await this.getMealList(id, menuType, false);
            } catch (error) { 
                console.log('error');
                closeToast(); 
            }
        },
        sellOut(item) { return !item.mealSpecificationVOList.every(({ repertoryType, usableSaleNum }) => (repertoryType === 2 && usableSaleNum <= 0) || repertoryType === 3); },
        async getFirstMenuList() {
            try {
                const data = { ...this.menuParam, menuType: 3 };
                let res = !this.previewUrlParams.menuPreview ? await get_first_menu_list(data) : await get_first_preview_menu_list(data);
                if (res.code === '200' && res.data.length) { this.menuList = res.data.map((item) => ({ ...item, menuType: 3 })); }
                return res;
            } catch (error) { 
                console.log('error');
            }
        },
        initMenuDomList(time) {
            setTimeout(() => {
                const els = this.$refs.mealGrouping;
                if (els) {
                    this.menuListDom = Array.from(els).map((el) => {
                        const rect = el.getBoundingClientRect();
                        return { top: rect.top + window.scrollY, height: rect.height };
                    });
                }
                this.isFreshMeal = false;
            }, time || 800);
        },
        async getMealList(menuId, menuType, isLoading = true) {
            try {
                if (isLoading) showLoadingToast({ message: this.$t('loading'), forbidClick: true, duration: 0 });
                const data = { menuId, menuType, ...this.menuParam };
                this.isFreshMeal = true;
                let res = !this.previewUrlParams.menuPreview ? await get_meal_list(data) : await get_meal_preview_list(data);
                if (res.code === '200') {
                    this.collapseList = res.data.map((item) => item.id);
                    this.mealArr = res.data.filter((item) => item.onlineMealVOList.length > 0);
                    this.subMenuList = res.data.flatMap((item) => (item.onlineMealVOList.length > 0 ? [item.name] : []));
                    this.initMenuLayout(800);
                }
                return res;
            } catch (error) { 
                console.log('error'); 
                closeToast(); 
            }
        },
        initData(option) {
            this.menuParam = { merchantId: this.merchantDetail?.merchantId || option.merchantId, channelOrderingId: +option.channelOrderingId };
            if (this.functionSwitch?.merchantOnlineOrdering === 0) { this.restingPopupShow = true; }
            this.initMenuAndMeal();
        },
        async getCart() {
            try {
                const res = await cart_get({ merchantId: this.merchantInfo.merchantId });
                let cartInfo = JSON.parse(res.data.cartInfo);
                //如果cartInfo是对象，并且对象为空，则设置为空数组
                if(typeof cartInfo === 'object' && Object.keys(cartInfo).length === 0) {
                    cartInfo = [];
                }
                if (res.data.cartInfo === null) cartInfo = [];
                useMainStore().setCartToStorage(cartInfo);
            } catch (e) { 
                console.log('error');
             }
        },
        closeCart() { this.cartModalVisible = false; },
        showQrOutsideModal() { this.qrOutsideModalVisible = true; this.closeCart(); },
        backNumSelect() {
            this.$router.push({ path: '/dineIn/qrOrder/index', query: { toScale: true, tableId: btoa(this.seatId), tableName: this.seatNum } });
        },
        addCart(data) {
            useMainStore().addToCart(data);
            this.$toast(this.$t('addSuccess'));
        },
        closeShopItemShow() { this.mealDetailVisible = false; }
    }
};
</script>

<style lang="scss" scoped>
.tab-title { max-width: 150px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.order {
    width: 100%; position: relative; padding-bottom: 140px;
    &--mealChoice { background-color: #ffffff; }
    .sticky {
        width: 100%; box-sizing: border-box;
        .dineInAction {
            min-width: 96px; height: 53px; padding: 5px 6px 5px 8px; box-sizing: border-box;
            border: 1px solid #d4d0ff; display: flex; justify-content: space-between; align-items: center;
            background-color: #f6f2ff; margin: 0 !important; cursor: pointer;
            &--mealicon {
                display: flex; width: 90%; align-items: center;
                & > .image { width: 25px; height: 25px; margin-right: 6px; }
                &--name { font-size: 14px; font-weight: 600; color: #333333; }
            }
            &--righticon { display: flex; & > .image { width: 18px; height: 18px; margin-left: 10px; } }
        }
        &--menuSearchWrp {
            display: flex; justify-content: space-between; align-items: center; padding: 0 10px; margin-top: 8px;
            &-search { width: 24px; height: 24px; }
        }
        &--tabsWrp {
            width: 100%; display: flex; margin: 8px 0; padding: 5px 15px 0 15px; overflow-x: auto; white-space: nowrap; box-sizing: border-box;
            &-menuBtn { display: flex; flex-direction: column; align-items: flex-end; justify-content: center; .image { width: 24px; height: 24px; margin: 0; } }
        }
    }
}
.menu-tabs { display: flex; overflow-x: auto; flex: 1; gap: 8px; }
.menu-tab-item { padding: 4px 12px; cursor: pointer; white-space: nowrap; font-size: 15px; line-height: 33px; }
.menu-tab-item.active { color: #7469f4; border-bottom: 3px solid #7469f4; }
.sub-menu-tabs { display: flex; overflow-x: auto; gap: 10px; }
.meal-group {
    margin: 0 10px;
    .meal-grouping {
        background-color: #ffffff; margin-top: 10px; border-radius: 15px;
        .container { position: relative; width: inherit; }
        .meal-group-title {
            position: relative; display: flex; flex-direction: column; justify-content: center; padding: 0 20px; cursor: pointer;
            .title { color: #333333; font-size: 16px; font-weight: 500; line-height: 22px; margin: 10px 0 5px 0; }
            .desc { color: #666666; font-size: 12px; font-weight: 400; line-height: 17px; margin-bottom: 10px; }
            .liner { height: 1px; width: 107%; background-color: #e2e2e4; margin-top: 5px; }
        }
    }
}
.meal-list-container { padding: 0 10px; }
.popup-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background-color: rgba(0,0,0,0.5); z-index: 999; display: flex; align-items: flex-end; justify-content: center; }
.cart { width: 100%; max-width: 750px; height: 100vh; margin: 0 auto; display: flex; justify-content: flex-end; flex-direction: column; }
.closeIcon { position: absolute; width: 30px; height: 30px; z-index: 99; top: 15px; right: 15px; }
.mealDetail { width: 100%; max-width: 750px; height: 100vh; position: relative; margin: 0 auto; overflow: auto; overscroll-behavior: contain; top: 105px; background-color: #fff; display: flex; justify-content: flex-end; flex-direction: column; border-radius: 15px 15px 0 0; }
.safe { margin-top: 29px; }
:deep(.u-collapse-item__content__text) { padding: 0 10px; }
.active-tab { border: 1px solid #7469f4; background-color: #fff !important; color: #7469f4 !important; }
.tableTitle { height: 100%; border-radius: 25px; padding: 9px 12px; background-color: #f5f5f8; color: #333333; font-size: 12px; font-weight: 400; box-sizing: border-box; cursor: pointer; white-space: nowrap; }
</style>
