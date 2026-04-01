<template>
    <div class="order" @click.stop>
        <Navigation
            ref="navbar"
            :showStore="true"
            :isGoBack="false"
            @goBack="goBack"
            class="navbar"
            :showLang="true"
            :isBackIcon="!previewUrlParams.menuPreview"
            :title="$t('order')"
            @logout="logOut"
        ></Navigation>
        <HomeHeader id="#pos/home" class="merchant-detail" page="home" :merchantDetail="merchantDetail"></HomeHeader>

        <div :style="stickyPlaceholderStyle"></div>
        <div class="sticky" ref="sticky" :style="stickyPosition">
            <!-- 菜单 -->
            <div class="order--mealChoice">
                <MealChoiceButton class="MealChoiceButton" @click="toRepast"></MealChoiceButton>
            </div>
            <div v-if="noticeBarText.length > 0 && showNoticeBar" class="happy-hour-notice-bar">
                <div class="notice-bar" style="color:#F55A56;padding:8px 12px;font-size:13px;">
                    {{ Array.isArray(noticeBarText) ? noticeBarText.join(' | ') : noticeBarText }}
                </div>
                <span class="close-icon" aria-label="close" @click="showNoticeBar = false">×</span>
            </div>
            <div class="sticky--menuSearchWrp">
                <div class="sticky--tabsWrp-menuBtn" @click.stop="openFirstMenuOption">
                    <img class="image" src="@/assets/images/common/icon_tabs_menu_normal.png" alt="tab icon" />
                </div>
                <!-- 菜单有多个显示菜单 -->
                <div class="custom-tabs" v-if="menuTabs.length > 0" style="display:flex;overflow-x:auto;flex:1;">
                    <div v-for="(tab, index) in menuTabs" :key="index" class="custom-tab-item"
                         :style="index == menuTabsActive ? 'color:#7469F4;border-bottom:3px solid #7469F4;font-weight:bolder' : 'font-weight:bolder'"
                         style="padding:0 12px;white-space:nowrap;cursor:pointer;font-size:15px;line-height:33px;"
                         @click="firstMenuChange(index)">
                        {{ tab }}
                    </div>
                </div>
                <!-- 搜索按钮 -->
                <div class="sticky--tabsWrp-menuBtn" v-if="!previewUrlParams.menuPreview">
                    <img class="sticky--menuSearchWrp-search" src="@/assets/images/common/icon_search_normal.png" alt="search icon" />
                </div>
            </div>
            <!-- 一级分组 -->
            <!-- 菜单有多个显示一级分组 -->
            <div class="sticky--tabsWrp">
                <div class="custom-tabs" style="display:flex;overflow-x:auto;">
                    <div v-for="(tab, index) in subMenuList" :key="index" class="tableTitle"
                         :class="index == currentActive ? 'active-tab' : ''"
                         style="white-space:nowrap;font-weight:bolder;"
                         @click="changeTabFun(index)">
                        {{ tab }}
                    </div>
                </div>
            </div>
        </div>

        <!-- 餐品 -->
        <div class="meal-group">
            <!-- <div class="get-free-member" v-if="!isLogin" @click="toGetFreeMembership">
                <img src="@/assets/images/order/get_free.svg" class="img" alt="free member icon" />
                <span class="text">{{ $t('getFreeMembership') }}</span>
            </div> -->
            <div class="to-login-toast" v-if="!isLogin && reedNum" @click="toGetFreeMembership" :class="reedNum ? 'havePoint' : 'noHavaPoint'">
                <div class="to-login-toast-title">
                    {{
                        reedNum
                            ? this.$t('eanPointSpent', {
                                  x: reedNum,
                                  needDouble: reedNum != 1 ? 's' : ''
                              })
                            : $t('membershipRewards')
                    }}
                </div>
                <div class="to-login-toast-content">
                    {{ reedNum ? $t('newLoginInNow') : $t('loginInNow') }}
                    <img src="@/assets/images/order/toLeft.svg" class="img" alt="to login icon" />
                </div>
            </div>
            <van-collapse v-model="collapseList" :border="false" @change="getDomDetail">
                <van-collapse-item class="meal-grouping" :name="item.id" v-for="item in mealArr" :key="item.id" ref="mealGrouping" :border="false">
                    <template #title>
                        <div class="meal-group-title">
                            <div class="title" :style="{ marginBottom: item.description ? '5px' : '10px' }">
                                {{ item.name }}
                                <span v-if="item.onlineMealVOList && item.onlineMealVOList.length" class="span">({{ item.onlineMealVOList.length }})</span>
                            </div>
                            <div v-if="item.description" class="desc">{{ item.description }}</div>
                            <div class="total-points" v-if="isLogin && item.type === 'points' && showUserPoint">{{ $t('currentPts') }} {{ totalPoints }}</div>
                            <!-- <div v-if="collapseList.includes(item.id)" class="liner"></div> -->
                        </div>
                    </template>
                    <div class="container">
                        <div class="meal-list-container">
                            <div class="liner"></div>
                            <Meal
                                v-for="(meal, index) in item.onlineMealVOList"
                                :key="index"
                                :MealInfo="meal"
                                @click="toDetailPage(meal, item)"
                                :type="item.type"
                                :currentMenuIsBusiness="currentMenuIsBusiness()"
                                :showBorder="index == item.onlineMealVOList.length - 1"
                                :notNeedCount="!((isOnlineOrderTimeEnable || orderAheadEnable) && !currentMenuIsBusiness() && sellOut(meal))"
                            ></Meal>
                        </div>
                    </div>
                </van-collapse-item>
            </van-collapse>
            <div class="safe">
                <Safe />
            </div>
        </div>

        <div v-if="cartModalVisible" class="popup-overlay" @click.self="closeCart">
            <div class="cart">
                <CartModalComponent @closeCart="closeCart" @clearCart="" :key="random" />
            </div>
        </div>
        <Drawer
            v-model="mealDetailVisible"
            placement="bottom"
            :max-height="'calc(100vh - 104.5px)'"
            round="15px"
            :z-index="9999"
            @close="closeShopItemShow"
        >
            <div class="mealDetail">
                <img class="closeIcon" v-if="mealData.pic" src="../../assets/images/common/image_close.svg" @click="closeShopItemShow" />
                <MealDetail
                    @closeCart="closeShopItemShow"
                    paddingBottom="345px"
                    type="cart"
                    :currentMenuIsBusiness="currentMenuIsBusiness()"
                    :currentMenuTime="currentMenuStartTime"
                    :cartData="mealData"
                    :key="shopItemRandom"
                />
            </div>
        </Drawer>
        <Step
            v-if="usableCart.length > 0 && fullAmountGiftList && fullAmountGiftList.merchantFreeItemRulesList && (isOnlineOrderTimeEnable || orderAheadEnable)"
            :fullAmountGiftList="fullAmountGiftList.merchantFreeItemRulesList"
            @applyFreeItem="$refs.mealModal.visible = true"
            :key="stepKey"
        />
        <MealModal v-if="fullAmountGiftList && fullAmountGiftList.merchantFreeItemRulesList" ref="mealModal" :fullAmountGiftList="fullAmountGiftList.merchantFreeItemRulesList" />
        <ShopFooter v-if="isOnlineOrderTimeEnable || orderAheadEnable" @goCart="goCart"></ShopFooter>
        <!-- 提前点餐弹框 -->
        <Popup v-model="popupShow"></Popup>
        <!-- 休息中弹框 -->
        <RestingPopup v-model:show="restingPopupShow"></RestingPopup>
        <!-- 一级菜单选项框 -->
        <MenuPickerPopup ref="MenuPickerPopup" :menuList="menuList" :activeFirst="menuTabsActive" :activeSub="currentActive" @clickSubTitle="changeFirstMenu"></MenuPickerPopup>
        <!-- 登录信息超时弹窗 -->
        <LoginTimeoutModal />
        <!-- Banner弹窗 -->
        <BannerModal ref="BannerModal" />
        <!--  LH菜单营业时间  -->
        <LHTimeSaleDetailsModal ref="LHTimeSaleDetailsModal" :menu-setting="menuSetting"></LHTimeSaleDetailsModal>
    </div>
</template>

<script>
import { get_meal_list, get_meal_preview_list } from '@/api/modules/meal.js';
import { get_first_menu_list, get_first_preview_menu_list } from '@/api/modules/menu.js';
import LHBusinessMixin from '@/mixins/LHBusinessMixin';
import RestingPopup from '@/pos/home/components/RestingPopup.vue';
import LHTimeSaleDetailsModal from '@/pos/order/components/LHTimeSaleDetailsModal.vue';
import MenuTab from '@/pos/order/components/MenuTab.vue';
import { showLoadingToast, closeToast } from 'vant';
import ShopFooter from './components/Footer.vue';
import Meal from './components/Meal.vue';
import MenuPickerPopup from './components/MenuPickerPopup.vue';
import Popup from './components/Popup.vue';
import BannerModal from '@/components/BannerModal/BannerModal.vue';
import MealChoiceButton from '@/components/MealChoiceButton/MealChoiceButton.vue';
import LoginTimeoutModal from '@/components/LoginTimeoutModal/LoginTimeoutModal.vue';
import HomeHeader from './components/HomeHeaders.vue';
import CartModalComponent from '@/pos/cart/cart.vue';
import { cart_get } from '@/api/modules/cart.js';
import Overlay from './components/overlay.vue';
import Liner from '@/components/Liner/Liner.vue';
import Safe from '@/components/safe/index.vue';
import MealDetail from '../mealDetail/index.vue';
import { zoneDate, setOtherTimeToToday, setOtherWeekToThisWeek } from '@/utils/time.js';
import Navigation from './components/Navigation.vue';
import dayjs from 'dayjs';
import Cookies from 'js-cookie';
import { getOnlineAvailableList, getBuyOneGetOneList, getHappyHourConfig, getFullAmountGiftList } from '@/api/modules/order.js';
import Step from './components/Steps.vue';
import { getRecommendMealSwitch } from '@/api/modules/meal';
import { formatNumber } from '@/utils/index.js';
import MealModal from './components/MealModals.vue';
import { useMainStore } from '@/store'
import { useMerchaStore } from '@/store/mercha'
import { useLanguageStore } from '@/store/language'
import { useSettingStore } from '@/store/setting'
import { useGlobalStore } from '@/store/global'
import { useMealStore } from '@/store/meal'
export default {
    components: {
        RestingPopup,
        Meal,
        ShopFooter,
        Popup,
        BannerModal,
        MealChoiceButton,
        LoginTimeoutModal,
        MenuPickerPopup,
        MenuTab,
        LHTimeSaleDetailsModal,
        HomeHeader,
        CartModalComponent,
        Overlay,
        Liner,
        Safe,
        MealDetail,
        Navigation,
        Step,
        MealModal
    },
    mixins: [LHBusinessMixin],
    data() {
        return {
            title: '',
            // 选中项
            menuTabsActive: 0,
            // 二级菜单选中项
            currentActive: 0,
            // 二级菜单列表
            subMenuList: [],
            // 餐品列表
            mealArr: [],
            // 菜单id
            menuId: 0,
            // 菜单列表
            menuList: [],
            // 当前选中的一级菜单
            selectFirstMenu: {
                name: '',
                id: 0
            },
            // 提前点餐提示框
            popupShow: false,
            //餐品模态框
            shopItemShow: false,
            shopItemRandom: 'shopItemRandom',
            // 菜单请求参数
            menuParam: {
                merchantId: '', // 门店id
                channelOrderingId: '' // 取餐id 2.外卖，3.门店自提， 4.车道自提
            },
            // 防抖滚动
            // stopPageScroll: false,
            // 是否显示休息中弹框
            restingPopupShow: false,
            // LH菜单
            LHMenu: [],
            // 餐品分组距离顶部的距离
            offsetTop: 0,
            menuListDom: [],
            //折叠面板
            collapseList: [],
            //购物车
            cartShow: false,
            random: 'cartModel',
            //是否刷新餐品
            isFreshMeal: false,
            goodData: {
                addTime: 0, // 添加到购物车的时间
                mealId: 0, // 餐品id
                menuId: 0, // 所在的菜单id
                menuMealId: 0, // 菜单餐品关联id
                merchantId: 0, // 商家id
                channelOrderingId: 0, // 订单类型
                modifierDTOList: [],
                name: '', // 名称
                note: '', // 单品备注
                price: '', // 价格
                quantity: '', // 数量
                specificationId: null, // 多规格id
                specifications: {}, // 选中的规格
                image: '', // 餐品图片
                totalPrice: 0, // 总价格
                mealStatus: 0, // 餐品状态 0 为可用
                channelIds: []
            },
            //成功加载图片数量
            img: 0,
            options: {},
            mealData: {},
            //tab的粘性定位
            stickyPosition: 'position: sticky',
            //所有组的DOM信息
            mealGroupingDomList: [],
            //占位的样式
            stickyPlaceholderStyle: '',
            //粘性定位样式
            stickyTabDom: null,
            //店铺图片的dom
            merchantDetailDom: null,
            //切换了tab
            changeTab: false,
            //积分换餐可用列表
            onlineAvailableList: [],
            buyOneGetOneList: [],
            showUserPoint: false,
            happyHourList: [],
            fullAmountGiftList: {},
            sendMealModal: false,
            stepKey: Math.random(),
            cartModalVisible: false,
            mealDetailVisible: false,
            //显示提示栏
            showNoticeBar: true
        };
    },
    computed: {
        merchantInfo() { return useMainStore().merchantInfo },
        cart() { return useMainStore().cart },
        isLogin() { return useMainStore().isLogin },
        userInfo() { return useMainStore().userInfo },
        integralSettings() { return useMainStore().integralSettings },
        isLoginTimeout() { return useMainStore().isLoginTimeout },
        functionSwitch() { return useSettingStore().functionSwitch },
        menuSetting() { return useSettingStore().menuSetting },
        previewUrlParams() { return useMerchaStore().previewUrlParams },
        mId() { return useMerchaStore().mId },
        languageDiningList() { return useLanguageStore().languageDiningList },
        activeLang() { return useLanguageStore().activeLang },
        lang() { return useLanguageStore().lang },
        merchantDetail() { return useMainStore().merchantDetail },
        orderMode() { return useMainStore().orderMode },
        appointmentTime() { return useMainStore().appointmentTime },
        usableCart() { return useMainStore().usableCart },
        isOpeningHours() { return useMainStore().isOpeningHours },
        availablePoints() { return useMainStore().availablePoints },
        cartTotal() { return useMainStore().cartTotal },
        usableCart() { return useMainStore().usableCart },
        totalCartMoney() { return useMainStore().totalCartMoney },
        /** 商家背景图 */
        orderImage() {
            // 服务端有可能会下发null
            // 这里进行判断为null，为null赋值为空字符串
            return this.merchantInfo.orderPageImg ?? '';
        },
        // 菜单tab
        menuTabs() {
            return this.menuList.map((item) => item.name);
        },
        isOnlineOrderTimeEnable() {
            return this.merchantInfo?.onlineOrderTimeEnable;
        },
        orderAheadEnable() {
            return this.merchantInfo?.orderAheadEnable;
        },
        dineInName() {
            let name = this.languageDiningList ? this.languageDiningList.filter((item) => item.id == 14) : [];
            return name.length > 0 ? name[0].name : null;
        },
        totalPoints() {
            return this.userInfo.totalPoints;
        },
        showPoint() {
            return this.integralSettings?.pointsEnable;
        },
        //计算菜单开始时间
        currentMenuStartTime() {
            const currentMenu = this.menuList[this.menuTabsActive];
            if (!currentMenu) {
                return;
            }
            if (currentMenu.salesTimeType === 1) return null;
            let salesTime = JSON.parse(currentMenu.salesTime);
            let appointmentTime = zoneDate();

            if (salesTime.availableType === 1) {
                let time = null;
                salesTime.list.map((item) => {
                    const startTime = setOtherTimeToToday(item.startTime, 0).valueOf();
                    if (zoneDate().isBefore(startTime) && !time) {
                        time = startTime;
                    }
                });
                if (!time) {
                    time = setOtherTimeToToday(salesTime.list[0].startTime, 1).valueOf();
                }
                return time;
            } else {
                const currentWeek = zoneDate().isoWeekday();

                const business = salesTime.list.map((item) => {
                    const diff = currentWeek > item.dayNum ? item.dayNum + 7 - currentWeek : item.dayNum - currentWeek;
                    item.startTime = setOtherTimeToToday(item.startTime).add(diff, 'day').valueOf();
                    item.endTime = setOtherTimeToToday(item.endTime).add(diff, 'day').valueOf();
                    return item;
                });
                business.sort((a, b) => a.startTime - b.startTime);
                let time = null;
                for (let i = currentWeek; i < currentWeek + business.length; i++) {
                    const num = i > 7 ? i - 7 : i;
                    const item = business.filter((item) => item.dayNum === num);
                    item.map((tar) => {
                        if (zoneDate().isBefore(tar.startTime) && !time) {
                            time = tar.startTime;
                        }
                    });
                }
                return time;
            }
        },
        //计算一美元能获取多少积分
        reedNum() {
            if (!this.integralSettings?.earnNum || !this.integralSettings?.orderObtainEnable || !this.integralSettings?.pointsEnable) {
                return;
            }
            return formatNumber(100 / this.integralSettings?.earnNum);
        },
        noticeBarText() {
            const array = [...this.happyHourList, ...[this.fullAmountGiftList]];
            const text = [];
            const target = {
                'zh-hans': 'zhName',
                es: 'esName',
                en: 'enName'
            };
            array.map((item) => {
                if (item) {
                    text.push(item[target[this.lang]] ? item[target[this.lang]] : item[target['en']]);
                }
            });
            return text;
        }
    },
    mounted() {
        const option = this.$route.query;
        this.title = this.$t('order');
        this.options = option || {};
        if (this.options?.channelOrderingId) {
            this.setOrderMode(Number(this.options?.channelOrderingId));
        }
        if (this.options?.menuPreview) {
            this.title = this.$t('menuPreview');
            this.setPreviewUrlParams(this.options);
            this.getLanguageDetailDingStyle(this.options); //获取右上角点餐渠道
        }
        if (this.options?.showCart) {
            this.cartModalVisible = true;
            this.initData(this.options);
            if (this.isLogin) {
                this.getCart();
            }
        }
        //onshow
        this.getRecommendMealSwitch();
        if (this.previewUrlParams.menuPreview) {
            this.setOrderMode(this.previewUrlParams.channelOrderingId); //修改点餐方式，存入vuex
            this.getMerchantFunction(this.previewUrlParams.merchantId); // 获取商家功能设置
        } else {
            let timer = setInterval(() => {
                if (this.merchantInfo.merchantId) {
                    this.getMerchantFunction();
                    if (!this.options?.showCart) {
                        if (this.isLogin) {
                            this.getCart();
                        }
                    }
                    clearInterval(timer);
                }
            }, 500);
        }
        this.initData(option);
        if (this.isLogin) {
            this.getUserDetail();
        }

        useGlobalStore().setIsInOrder(true);
        this.random = Math.random();
        this.stepKey = Math.random();

        let debounceTimer = null;
        this._scrollHandler = () => {
            const merchantEl = document.querySelector('.merchant-detail');
            if (merchantEl) {
                const rect = merchantEl.getBoundingClientRect();
                if (rect.top + rect.height - 56 > 0) {
                    this.stickyPlaceholderStyle = '';
                    this.stickyPosition = 'position: sticky;';
                } else {
                    if (this.stickyTabDom) {
                        this.stickyPlaceholderStyle = `width: 100%;height: ${this.stickyTabDom.height}px;`;
                    }
                    this.stickyPosition = 'position: fixed;';
                }
            }
            if (this.changeTab) {
                this.changeTab = false;
                return;
            }
            clearTimeout(debounceTimer);
            debounceTimer = setTimeout(() => {
                const scrollTop = document.documentElement.scrollTop || document.body.scrollTop;
                for (let i = 0; i < this.mealGroupingDomList.length; i++) {
                    const item = this.mealGroupingDomList[i];
                    const offsetTop = item.top - (this.merchantDetailDom?.height || 0) - 40;
                    if (offsetTop <= scrollTop && scrollTop < offsetTop + item.height) {
                        this.currentActive = i;
                        break;
                    }
                }
            }, 100);
        };
        window.addEventListener('scroll', this._scrollHandler);
    },
    beforeUnmount() {
        if (this._scrollHandler) {
            window.removeEventListener('scroll', this._scrollHandler);
        }
    },
    watch: {
        merchantInfo: {
            handler(newVal, oldVal) {
                if (this.isLogin) return; //登录状态，无需弹banner
                const today = new Date().toISOString().slice(0, 10); // 获取当天日期 YYYY-MM-DD

                // 从 cookie 里取出上一次弹窗的日期
                const lastShown = Cookies.get('menuBannerShownDate');

                const isSameDay = lastShown === today;
                if (isSameDay) return; //同一天内，无需弹banner

                this.$nextTick(() => {
                    //banner开关开启+有图片+banner显示位置不是只有checkout页面
                    const flag = this.$refs['BannerModal'] && newVal.giftPromoBannerEnable && newVal.giftPromoBannerImg && newVal.giftPromoBannerPosition !== 2;
                    // console.log('BannerModal', this.$refs['BannerModal']);
                    // console.log('flag', flag);
                    if (flag) {
                        this.$refs['BannerModal'].visible = true;
                        // 设置 cookie，过期时间 1 天
                        Cookies.set('menuBannerShownDate', today, { expires: 1 });
                    }
                });
            },
            deep: true,
            immediate: true
        },
        // 监听就餐方式发生改变
        orderMode(newVal, oldVal) {
            this.menuParam.channelOrderingId = newVal;
            this.initMenuAndMeal();
        },
        // 监听语言发生改变
        lang(newVal, oldVal) {
            this.initMenuAndMeal();
        },
        // 监听预约时间变化
        appointmentTime(newVal, oldVal) {
            this.menuParam.appointmentTime = newVal;
            this.initMenuAndMeal();
        },
        //监听是否登录
        isLogin(newVal, oldVal) {
            //之前是有登录且现在是登录超时, 重新获取列表（要过滤掉积分餐品）
            if (oldVal && this.isLoginTimeout) {
                this.initMenuAndMeal();
            }
        }
    },
    methods: {
        setOrderMode(...args) { return useMerchaStore().setOrderMode(...args) },
        setPreviewUrlParams(...args) { return useMerchaStore().setPreviewUrlParams(...args) },
        getOnlineSetting(...args) { return useMerchaStore().getOnlineSetting(...args) },
        getMerchantFunction(...args) { return useSettingStore().getMerchantFunction(...args) },
        getLanguageDetailDingStyle(...args) { return useLanguageStore().getLanguageDetailDingStyle(...args) },
        removeCart(...args) { return useMainStore().removeCart(...args) },
        setCartToStorage(...args) { return useMainStore().setCartToStorage(...args) },
        replaceCartItem(...args) { return useMainStore().replaceCartItem(...args) },
        addToCart(...args) { return useMainStore().addToCart(...args) },
        setActiveSelectId(...args) { return useMealStore().setActiveSelectId(...args) },
        getUserDetail(...args) { return useMainStore().getUserDetail(...args) },
        /** 点击搜索icon触发跳转 */
        toSearchPage() {
            this.$gtagFun('type_OrderSearchMeal');
            const { channelOrderingId, merchantId } = this.menuParam;
            this.$router.push({
                path: '/pos/search/index',
                query: {
                    channelOrderingId: channelOrderingId,
                    merchantId: merchantId
                }
            });
        },
        //判断商品是否售罄
        sellOut(item) {
            return !item.mealSpecificationVOList.every(({ repertoryType, usableSaleNum }) => {
                return (repertoryType === 2 && usableSaleNum <= 0) || repertoryType === 3;
            });
        },
        /** 点击餐品触发跳转到详情页 */
        toDetailPage(item, target) {
            // if (!this.isOnlineOrderTimeEnable && !this.orderAheadEnable) {
            //     return;
            // }

            this.$gtagFun('type_OrderToRepastDetail');
            // 线上点餐开关没有开启
            if (this.functionSwitch?.merchantOnlineOrdering === 0) {
                this.restingPopupShow = true;
                return;
            }

            // 当前为Lh并且LH没有在营业时间 或者没有开启提前点餐
            if (this.selectFirstMenu.menuType === 4 && !this.isLHMenuOperating && this.merchantInfo.orderAheadEnable !== 1) {
                return;
            }
            const { id, menuId, menuType, assId, menuMealId } = item;
            const data = {
                mealId: id,
                menuId,
                menuMealId: assId || menuMealId,
                ...this.menuParam,
                menuType
            };
            this.mealData = {
                data,
                isUpdate: false,
                pic: item.image,
                type: item.isBogo ? 'bogo' : target.type
            };
            sessionStorage.setItem('query', JSON.stringify(data));
            this.shopItemRandom = 'shopItemRandom' + Math.random();
            this.mealDetailVisible = true;
            this.shopItemShow = true;
        },
        // 当前菜单是否在可售时间
        currentMenuIsBusiness() {
            const currentMenu = this.menuList[this.menuTabsActive];
            if (!currentMenu) {
                return;
            }

            // 如果菜单不是按照指定之间营业，直接返回
            if (currentMenu.salesTimeType === 1) return false;

            let salesTime = JSON.parse(currentMenu.salesTime);
            let appointmentTime = zoneDate();
            // 如果选择了预约时间
            if (this.appointmentTime) {
                appointmentTime = zoneDate({ timestamp: this.appointmentTime });
            }
            let business = [];

            // 1 为每天 2 为每周
            if (salesTime.availableType === 1) {
                business = salesTime.list;
                business.map((item) => {
                    item.startTime = setOtherTimeToToday(item.startTime, 0).valueOf();
                    item.endTime = setOtherTimeToToday(item.endTime, 0).valueOf();
                });
                //因跨天将appointmnentTime设置今天或明天去比较
                //设置菜单营业时间
                return !business.some((item) => appointmentTime.isBetween(item.startTime, item.endTime) || appointmentTime.add(1, 'day').isBetween(item.startTime, item.endTime));
            } else {
                // 筛选出符合星期的时间段  跨天按周查看昨天的数据和今天的数据
                const lastDayNum = appointmentTime.isoWeekday() - 1 == 0 ? 7 : appointmentTime.isoWeekday() - 1;
                business = salesTime.list.filter((item) => item.dayNum === appointmentTime.isoWeekday() || item.dayNum === lastDayNum);
                // 将时间进行更新
                business = business.map((item) => {
                    item.startTime = setOtherTimeToToday(item.startTime)
                        .add(item.endTimeIsNext && item.dayNum != appointmentTime.isoWeekday() ? -1 : 0, 'day')
                        .valueOf();
                    item.endTime = setOtherTimeToToday(item.endTime)
                        .add(item.endTimeIsNext && item.dayNum != appointmentTime.isoWeekday() ? -1 : 0, 'day')
                        .valueOf();
                    return item;
                });
                // 如果一个都没符合就代表没有在指定可售时间内
                return !business.some((item) => appointmentTime.isBetween(item.startTime, item.endTime));
            }
        },

        /** tab栏发生改变触发 */
        changeTabFun(index) {
            this.$gtagFun('type_OrderThirdCategoryItem');
            this.currentActive = index;
            this.changeTab = true;
            window.scrollTo({ top: this.mealGroupingDomList[index].top, behavior: 'smooth' });
        },
        /** 选择菜单触发 */
        async changeFirstMenu(firstIndex, subIndex) {
            this.$gtagFun('type_OrderThirdCategoryItem');
            // 调用一级菜单发生改变的函数
            if (this.menuTabsActive !== firstIndex) {
                this.menuTabsActive = firstIndex;
                this.firstMenuChange(firstIndex, () => {
                    this.changeTabFun(subIndex);
                });
            } else {
                this.changeTabFun(subIndex);
            }
        },
        // 一级菜单tab发生改变
        async firstMenuChange(index, callback) {
            await window.scrollTo({ top: 0, behavior: 'smooth' });
            this.$gtagFun('type_OrderSecondLevelMenu');
            this.selectFirstMenu = this.menuList[index];
            const { id, menuType } = this.selectFirstMenu;
            // 调用二级菜单与餐品请求进行刷新
            this.currentActive = 0;
            this.getMealList(id, menuType, callback);
        },
        /** 打开一级菜单选项框 */
        openFirstMenuOption() {
            this.$gtagFun('type_OrderFirstLevelMenu');
            this.$refs.MenuPickerPopup.visible = true;
        },
        /** 前往购物车 */
        goCart() {
            this.$gtagFun('type_OrderToCart');
            this.cartModalVisible = true;
        },
        /** 初始化菜单和餐品 */
        async initMenuAndMeal() {
            showLoadingToast({ message: this.$t('loading'), forbidClick: true, duration: 0 });
            try {
                await Promise.allSettled([
                    // 获取一级菜单
                    this.getFirstMenuList()
                ]);
                this.selectFirstMenu = this.menuList[this.menuTabsActive];
                const { id, menuType } = this.selectFirstMenu;
                // 获取online可用列表
                await Promise.allSettled([
                    // 获取餐品列表
                    this.getMealList(id, menuType)
                ]);
            } catch (error) {
                // console.log(error);
                closeToast();
            }
        },
        /** 获取菜单列表 */
        async getFirstMenuList() {
            try {
                const data = {
                    ...this.menuParam,
                    menuType: 3,
                    point: this.totalPoints
                };
                let res = [];
                if (!this.previewUrlParams.menuPreview) {
                    res = await get_first_menu_list(data);
                } else {
                    res = await get_first_preview_menu_list(data);
                }
                if (res.code === '200') {
                    const { data } = res;
                    if (data.length) {
                        // 处理一级菜单数据
                        this.menuList = data.map((item) => ({
                            ...item,
                            menuType: 3
                        }));
                    }
                }
                return res;
            } catch (error) {
                // console.log(error);
            }
        },
        /** 获取餐品列表 */

        async getMealList(menuId, menuType, callback) {
            showLoadingToast({ message: this.$t('loading'), forbidClick: true, duration: 0 });
            this.getHappyHourConfig();
            this.getFullAmountGiftList();
            // 处理请求参数
            const data = {
                menuId,
                menuType,
                ...this.menuParam
            };
            let res = [];
            this.isFreshMeal = true;
            const url = this.previewUrlParams.menuPreview ? get_meal_preview_list : get_meal_list;
            Promise.allSettled([
                url(data),
                getOnlineAvailableList({
                    channelOrderingId: this.orderMode,
                    merchantId: this.merchantInfo.merchantId,
                    menuId
                }),
                getBuyOneGetOneList({
                    channelOrderingId: this.orderMode,
                    merchantId: this.merchantInfo.merchantId,
                    menuId
                })
            ])
                .then(([res1, res2, res3]) => {
                    if (res1.value.code === '200') {
                        const id = Math.random() + 'pointsRedemption';
                        this.collapseList = [id];
                        // 筛选出一级菜单下有餐品的分组
                        res1.value.data.map((item) => {
                            this.collapseList.push(item.id);
                        });

                        const buyOneGetOneList =
                            (res3.value.code == 200 &&
                                res3.value.data.map((item) => {
                                    return {
                                        ...item,
                                        name: item.mealName,
                                        id: item.mealId,
                                        isBogo: true
                                    };
                                })) ||
                            [];
                        const enablePointsList =
                            res2.value.data
                                .map((item) => {
                                    let isEnable = false;
                                    item.mealSpecificationVOList.map((tar) => {
                                        if (tar.point && tar.point <= this.totalPoints) {
                                            isEnable = true;
                                        }
                                    });
                                    if (isEnable || !this.isLogin) {
                                        return {
                                            ...item,
                                            name: item.mealName,
                                            id: item.mealId
                                        };
                                    }
                                })
                                .filter((item) => item !== undefined) || [];
                        //判断
                        this.showUserPoint = enablePointsList.length > 0;

                        const allList = this.isLogin && this.showPoint ? [...enablePointsList, ...buyOneGetOneList] : buyOneGetOneList;

                        this.mealArr =
                            res2.value.code === '200' && allList.length > 0
                                ? [
                                      {
                                          id,
                                          name: this.$t('rewardsDeals'),
                                          onlineMealVOList: allList,
                                          description: this.$t('rewardsDealsDesc'),
                                          type: 'points'
                                      }
                                  ].concat(res1.value.data.filter((item) => item.onlineMealVOList.length > 0))
                                : res1.value.data.filter((item) => item.onlineMealVOList.length > 0);
                        // 生成出一级菜单下有餐品分组名称的数组

                        this.subMenuList = this.mealArr.flatMap((item) => (item.onlineMealVOList.length > 0 ? [item.name] : []));
                        this.$nextTick(() => {
                            this.getDomDetail(callback);
                        });
                    }
                })
                .finally(() => {
                    closeToast();
                });
        },
        //获取需要粘性定位的tab高度，菜单分组的top值
        getDomDetail(callback) {
            setTimeout(() => {
                const stickyEl = document.querySelector('.sticky');
                const merchantEl = document.querySelector('.merchant-detail');
                const groupEls = document.querySelectorAll('.meal-grouping');

                this.stickyTabDom = stickyEl?.getBoundingClientRect() || { height: 0 };
                this.merchantDetailDom = merchantEl?.getBoundingClientRect() || { height: 0 };
                this.mealGroupingDomList = Array.from(groupEls).map((el) => {
                    const rect = el.getBoundingClientRect();
                    return {
                        ...rect.toJSON(),
                        top: rect.top + document.documentElement.scrollTop - this.stickyTabDom.height - 56 - 10
                    };
                });
                if (typeof callback === 'function') {
                    callback();
                }
            }, 600);
        },
        // 前往切换点餐方式
        toRepast() {
            this.$gtagFun('type_SwitchOrder');
            this.$router.replace('/pos/repast/repast');
        },
        initData(option) {
            // 为请求参数初始化
            this.menuParam = {
                merchantId: this.merchantDetail?.merchantId || option.merchantId,
                channelOrderingId: +option.channelOrderingId
            };
            // 如果选择了自定义时间上传预约时间
            if (this.appointmentTime) {
                this.menuParam.appointmentTime = this.appointmentTime;
            }

            // 开启提前点餐, 并且线上点餐开关开启
            if (this.merchantInfo.orderAheadEnable && this.functionSwitch?.merchantOnlineOrdering === 1) {
                // 就餐方式为外卖并且没有选预约时间 或者预约时间已过
                if ((this.orderMode === 2 && !this.appointmentTime) || dayjs().isAfter(this.appointmentTime)) {
                    this.popupShow = true;
                }
            }
            // 线上点餐开关没有开启
            if (this.functionSwitch?.merchantOnlineOrdering === 0) {
                this.restingPopupShow = true;
            }
            this.initMenuAndMeal();
        },
        toggleCollapse(id) {
            const idx = this.collapseList.indexOf(id);
            if (idx > -1) {
                this.collapseList.splice(idx, 1);
            } else {
                this.collapseList.push(id);
            }
            this.getDomDetail();
        },
        goBack() {
            this.$router.push('/pos/home/home');
        },
        // 获取购物车列表
        async getCart() {
            try {
                const res = await cart_get({
                    merchantId: this.merchantInfo.merchantId
                });
                
                let cartInfo = JSON.parse(res.data.cartInfo);
                //如果cartInfo是对象，并且对象为空，则设置为空数组
                if(typeof cartInfo === 'object' && Object.keys(cartInfo).length === 0) {
                    cartInfo = [];
                }
                // 后端数据是JSON需要转义
                if (res.data.cartInfo === null) {
                    cartInfo = [];
                }
                this.setCartToStorage(cartInfo);
            } catch (e) {
                //TODO handle the exception
                console.log('获取购物车列表失败');
            }
        },
        closeCart() {
            this.cartModalVisible = false;
        },
        // 加入购物车
        addCart(data) {
            this.addToCart(data);

            this.$toast(
                this.$t('addSuccess'),
                2000,
                {
                    width: '200px'
                },
                '@/assets/images/common/toast_success.png',
                {
                    height: '70px',
                    width: '70px'
                }
            );
        },
        //关闭详情模态框
        closeShopItemShow() {
            this.mealDetailVisible = false;
            this.setActiveSelectId(null);
        },
        toGetFreeMembership() {
            this.$router.push('/pos/login/index');
        },
        getRecommendMealSwitch() {
            getRecommendMealSwitch({ merchantId: this.merchantInfo.merchantId }).then((res) => {
                useGlobalStore().setUpsellSwitch(res.data);
            });
        },
        //获取happyHour配置
        getHappyHourConfig() {
            const param = {
                activityChannels: [1],
                merchantId: this.merchantInfo.merchantId
            };
            getHappyHourConfig(param).then((res) => {
                let array = [];
                if (res.code === '200') {
                    this.happyHourList = res.data || [];
                }
            });
        },
        //获取满额赠菜餐品列表
        getFullAmountGiftList() {
            const param = {
                activityChannels: [1],
                merchantId: this.merchantInfo.merchantId,
                appointmentTime: this.appointmentTime,
                channelOrderingId: this.orderMode
            };
            getFullAmountGiftList(param).then((res) => {
                if (res.code === '200') {
                    res.data &&
                        res.data.merchantFreeItemRulesList.forEach((spec) => {
                            spec.minimumSpendAmount = spec.minimumSpendAmount / 100;
                            spec.assList.forEach((ass) => {
                                ass.minimumSpendAmount = spec.minimumSpendAmount;
                            });
                        });
                    this.fullAmountGiftList = res.data;
                }
            });
        },
        logOut() {
            this.initMenuAndMeal();
        }
    }
};
</script>

<style lang="scss" scoped>
.order {
    background-color: #f5f5f8;
}

.tab-title {
    max-width: 150px;
    @include text-ellipsis;
}

.MealChoiceButton {
    margin-right: 16px;
}

.happy-hour-notice-bar {
    min-height: 36px;
    border-bottom: 1px solid #f55a56;
    border-top: 1px solid #f55a56;
    display: flex;
    align-items: center;
    width: 100%;
    position: relative;
    background-color: #ffedec;

    .notice-bar {
        flex: 1;
        min-width: 0;
    }

    .close-icon {
        margin-left: auto;
        flex-shrink: 0;
        color: #f55a56;
        padding: 0 12px;
        font-size: 18px;
        line-height: 1;
        cursor: pointer;
        user-select: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        position: absolute;
        top: 0;
        right: 0;
        transform: translateY(50%);
    }
}

.appoint {
    padding-right: 16px;
    font-size: 12px;
    color: #999;
    text-align: center;
}

.order {
    width: 100%;
    // height: 300vh;
    position: relative;
    padding-top: 56px;
    padding-bottom: 140px;

    &--mealChoice {
        background-color: #ffffff;
    }

    .sticky {
        width: 100%;
        max-width: 750px;
        box-sizing: border-box;
        // position: sticky;
        top: 56px;
        background-color: #fff;
        z-index: 990;

        &--searchWrp {
            width: 91.2%;
            height: 43.5px;
            border: 0.5px solid #cccccc;
            border-radius: 8px;
            @include flex-start;
            padding-left: 16px;
            box-sizing: border-box;

            .search {
                width: 16px;
                height: 16px;
                margin: 0;
            }

            .text {
                margin-left: 8px;
                color: #b3b3b3;
                font-size: 14px;
                font-weight: 400;
                line-height: 20px;
            }
        }

        &--menuSearchWrp {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 0 10px;
            margin-top: 7.5px;

            &--menuWrp {
                flex: 1;
                overflow-y: scroll;
            }

            &-search {
                width: 24px;
                height: 24px;
            }
        }

        &--tabsWrp {
            width: 100%;
            display: flex;
            padding: 10px 15px 10px 15px;
            overflow-x: auto;
            white-space: nowrap;
            box-sizing: border-box;
            border-bottom: 0.5px solid #cccccc;

            &-menuBtn {
                display: flex;
                flex-direction: column;
                align-items: flex-end;
                justify-content: center;

                .image {
                    width: 24px;
                    height: 24px;
                    margin: 0;
                }
            }

            :deep(.v-tabs__container-item) {
                background-color: #f5f5f8;
                margin-right: 10px;
                color: #666666;
                border-radius: 25px;
                padding: 0 15px !important;
            }
        }
    }
}

.notice-container {
    @include space-between;
    width: 100%;
    height: 30px;
    padding: 0 15px;
    line-height: 30px;
    font-size: 12px;
    font-weight: 400;
    color: #ff8933;
    background: #fff4e6;
    box-sizing: border-box;

    .text {
        width: fit-content;
        /* 这里是关键获取具体宽度，避免弹性盒子无限延长 */
        word-break: break-all;
        text-overflow: ellipsis;
        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 1;
        /* 这里是超出几行省略 */
        overflow: hidden;
    }

    .notice-right {
        width: 12px;
        height: 12px;
    }
}

.meal-group {
    margin: 0 10px;

    .havePoint {
        background-image: url('@/assets/images/order/toLogin1.svg');
        background-size: 100% auto;
        background-repeat: no-repeat;
        background-position: center center;
    }

    .noHavaPoint {
        background-image: url('@/assets/images/order/toLogin2.svg');
        background-size: 100% auto;
        background-repeat: no-repeat;
        background-position: center center;
    }

    .to-login-toast {
        padding: 10px 35% 10px 15px;
        height: 100px;
        border-radius: 15px;
        margin-top: 15px;
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
        justify-content: space-around;

        &-title {
            font-size: 18px;
            font-weight: 500;
            color: #333333;
            margin-bottom: 5px;
        }

        &-content {
            display: flex;
            align-items: center;
            font-size: 13px;
            font-weight: 400;
            color: #666666;

            .img {
                width: 18px;
                height: 14px;
                margin-left: 5px;
            }
        }
    }

    .get-free-member {
        font-size: 12px;
        font-weight: 400;
        display: flex;
        align-items: center;
        justify-content: center;
        background-color: #7469f4;
        padding: 13.3px 25px;
        color: #fff;
        border-radius: 35px;
        margin: 15px auto;
        width: fit-content;
        cursor: pointer;

        .img {
            width: 18px;
            height: 18px;
            margin-right: 5px;
        }
    }

    .meal-grouping {
        background-color: #ffffff;
        margin-top: 10px;
        border-radius: 15px;
        overflow: hidden;

        .container {
            position: relative;
            width: inherit;
            padding: 0 10px;
        }

        .meal-group-title {
            position: relative;
            display: flex;
            flex-direction: column;
            justify-content: center;
            padding: 0 10px;
            cursor: pointer;

            .title {
                color: #333333;
                font-size: 18px;
                font-weight: 500;
                line-height: 22px;
                margin: 10px 0 5px 0;
            }

            .desc {
                color: #666666;
                font-size: 12px;
                font-weight: 400;
                line-height: 16.5px;
                margin-bottom: 10px;
            }

            .total-points {
                margin-bottom: 10px;
            } 
        }
    }
    .liner {
        height: 1px;
        width: 100%;
        background-color: #e2e2e4;
        margin-top: 5px;
    }
}

.cart-popup {
    width: 100%;
    max-width: 750px;
    margin: 0 auto;
    background: transparent;
}

.cart {
    width: 100%;
    max-width: 750px;
    height: 100vh;
    margin: 0 auto;
    display: flex;
    justify-content: flex-end;
    flex-direction: column;
}

.closeIcon {
    position: absolute;
    width: 30px;
    height: 30px;
    z-index: 99;
    top: 15px;
    right: 15px;
}

.mealDetail {
    width: 100%;
    max-width: 750px;
    position: relative;
    margin: 0 auto;
    min-height: 0;
    height: 100%;
    max-height: 100%;
    overflow: auto;
    overscroll-behavior: contain;
    background-color: #fff;
    display: flex;
    justify-content: flex-end;
    flex-direction: column;
}

.safe {
    margin-top: 28.5px;
}

.disabledScroll {
    height: 30vh;
    overflow: hidden;
}

.popup-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: rgba(0, 0, 0, 0.5);
    z-index: 9999;
    display: flex;
    align-items: flex-end;
    justify-content: center;
}

:deep(.van-collapse-item__content) {
    padding: 0 10px;
}

:deep(.van-cell) {
    padding: 0 10px;
    align-items: flex-start;
}

:deep(.van-cell__right-icon) {
    margin-top: 15px;
    font-size: 18px;
    color: #333333;
}

:deep(.van-collapse-item--expanded .van-cell__right-icon) {
    transform: rotate(180deg);
}

:deep(.u-tabs__wrapper__nav__line) {
    display: none;
}

.active-tab {
    border: 1px solid #7469f4;
    background-color: #fff !important;
    color: #7469f4 !important;
}

.tableTitle {
    height: 100%;
    border-radius: 25px;
    padding: 9px 12px;
    background-color: #f5f5f8;
    color: #333333;
    font-size: 13px;
    font-weight: 400;
    box-sizing: border-box;
    margin-right: 10px;
}
</style>
