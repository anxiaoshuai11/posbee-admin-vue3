<template>
    <div class="home">
        <HomeHeader id="#pos/home" page="home" :merchantDetail="merchantDetail" :url="homeImage"></HomeHeader>
        <div class="coupon" v-if="couponList.length && couponVisible">
            <CunponToast :couponList="couponList" @click="openCouponModal"></CunponToast>
        </div>
        <!-- <MerchantHeader id="#pos/home" page="home" :merchantDetail="merchantDetail" :url="homeImage"></MerchantHeader> -->
        <div id="channel" class="contentWrp" v-if="functionSwitch.merchantOnlineOrdering !== 0">
            <template v-for="(item, index) in newEntranceArr" :key="index">
                <!-- <div class="contentWrp--liWrp" v-if="item.enable === 1" @click="goUrl(item)"> -->
                <div
                    :class="[newEntranceArr.length == 3 ? 'contentWrp--liWrp' : newEntranceArr.length == 2 ? 'contentWrp--liWrp2' : 'contentWrp--liWrp3']"
                    @click="goUrl(item)"
                    role="button"
                    :style="`background-color: ${item.backGroundColor}`"
                >
                    <img class="image" :src="item.imgUrl" alt="menu icon" />
                    <div class="aTitle">
                        <span class="title">{{ item.title }}</span>
                    </div>
                    <!-- <span class="remark">{{ item.remark }}</span> -->
                </div>
            </template>
        </div>
        <div id="channel2" class="contentWrp2">
            <template v-for="(item, index) in newEntranceArr2" :key="index">
                <!-- <div class="contentWrp--liWrp" v-if="item.enable === 1" @click="goUrl(item)"> -->
                <div :class="[newEntranceArr2.length == 2 ? 'contentWrp2--liWrp' : 'contentWrp2--liWrp2']" @click="goUrl(item)" role="button">
                    <img class="image" :src="item.id == 5 && waitTotalCount ? item.imgActiveUrl : item.imgUrl" alt="menu icon" />
                    <div class="viewText">
                        <span class="title">{{ item.title }}</span>
                        <span v-if="item.id == 5 && waitTotalCount" class="queues">{{ $t('queues') }} {{ waitTotalCount }}</span>
                        <span v-if="item.id == 6" class="queues">{{ $t('nextSeven') }}</span>
                    </div>
                    <div v-if="item.id == 5 && waitCountNow" class="countIcon">{{ waitCountNow }}</div>
                    <!-- <span class="remark">{{ item.remark }}</span> -->
                </div>
            </template>
        </div>

        <!-- <div class="copyright">{{ $dayjs().year() }} Front {{ $t('allRightsReserved') }}</div> -->
        <!-- 优惠券折扣提示 -->
        <!-- <CunponToast v-if="showCouponBottom" class="cunponClass" :couponList="couponList" @click="openCouponModal"></CunponToast> -->
        <!-- 优惠券弹窗 -->
        <CunponModal
            ref="CunponModal"
            :couponList="couponList"
            :triggeringCoupons="triggeringCoupons"
            :announcement="announcement"
            :showFooter="showFooter"
            :title="announcement ? $t('storeAnnouncement') : ''"
            @cancel="cancelFun"
            @jumpTo="jumpToFun"
        ></CunponModal>
        <!-- 提前点餐弹框 -->
        <Popup v-model:show="popupShow"></Popup>
        <!-- 休息中弹框 -->
        <RestingPopup v-model:show="restingPopupShow"></RestingPopup>
        <!-- 登录信息超时弹窗 -->
        <LoginTimeoutModal />
    </div>
</template>

<script>
import { get_merchant_id, get_online_setting, update_ding_style } from '@/api/modules/home.js';
import CunponToast from '@/components/CunponToolTips/CunponToolTips.vue';
import { showLoadingToast, closeToast } from 'vant';
import Popup from '@/pos/order/components/Popup.vue';
import RestingPopup from './components/RestingPopup.vue';
import onlineOrderSwitch from '@/mixins/onlineOrderSwitchMixin';
import HomeHeader from './components/HomeHeaders.vue';
import CunponModal from '@/components/CunponModal/CunponModal.vue';
import LoginTimeoutModal from '@/components/LoginTimeoutModal/LoginTimeoutModal.vue';
import { get_current_num, get_waitList_detail } from '@/api/modules/order.js';
import { orderSettingBase } from '@/api/modules/order.js';
import { onlineOrderDistanceCheck } from '@/api/modules/address.js';
import { filterLocal } from '@/utils/index.js';
import waitlistImg from '@/assets/images/home/waitlist.png';
import waitsGif from '@/assets/images/home/waits.gif';
import reservationImg from '@/assets/images/home/reservation.png';
import { useMainStore } from '@/store'
import { useMerchaStore } from '@/store/mercha'
import { useLanguageStore } from '@/store/language'
import { useSettingStore } from '@/store/setting'
import { useGlobalStore } from '@/store/global'
import { useAddressStore } from '@/store/address'

let isFirstShow = true; // 全局标识
export default {
    components: {
        Popup,
        RestingPopup,
        CunponToast,
        HomeHeader,
        CunponModal,
        LoginTimeoutModal
    },
    mixins: [onlineOrderSwitch],
    data() {
        return {
            popupShow: false,
            restingPopupShow: false,
            // merchantInfo: {},
            // 显示优惠券折扣提示
            // showCouponBottom: false,
            showFooter: true,
            waitTotalCount: 0, //等位总人数
            waitCountNow: 0, //当前排在第几位
            triggeringCoupons: false //是否手动触发优惠券
        };
    },
    computed: {
        merchantInfo() { return useMainStore().merchantInfo },
        mId() { return useMainStore().mId },
        isLogin() { return useMainStore().isLogin },
        isLoginTimeout() { return useMainStore().isLoginTimeout },
        userInfo() { return useMainStore().userInfo },
        orderMode() { return useMerchaStore().orderMode },
        lang() { return useLanguageStore().lang },
        activeLang() { return useLanguageStore().activeLang },
        uselanguageDiningList() { return useLanguageStore().uselanguageDiningList },
        functionSwitch() { return useSettingStore().functionSwitch },
        orderBasicSettings() { return useSettingStore().orderBasicSettings },
        uselanguageDiningList() { return useLanguageStore().uselanguageDiningList },
        merchantDetail() { return useMainStore().merchantDetail },
        diningStyleVO() { return useMainStore().diningStyleVO },
        isOpeningHours() { return useMainStore().isOpeningHours },
        appointmentTime() { return useMainStore().appointmentTime },
        deliveryAddress() { return useMainStore().deliveryAddress },
        getBusinessStatus() { return useMainStore().getBusinessStatus },
        couponList() { return useGlobalStore().couponList },
        announcement() { return useGlobalStore().announcement },
        domainList() { return useGlobalStore().domainList },
        isInOrder() { return useGlobalStore().isInOrder },
        // 快捷入口列表
        newEntranceArr() {
            // 没有启用线上点餐开关，直接返回等位，预约快捷方式
            if (this.functionSwitch.merchantOnlineOrdering === 0) {
                return entranceArr;
            }
            // 合并多语言就餐方式
            let newEntranceArr = this.uselanguageDiningList;
            // 筛选出启用的快捷方式
            return newEntranceArr.filter((v) => this.merchantInfo?.diningStyleVO?.[v.fieldName]);
        },
        newEntranceArr2() {
            let entranceArr = [
                {
                    id: 5,
                    title: this.$t('queueForNumber'),
                    remark: 'Good taste',
                    imgUrl: waitlistImg,
                    imgActiveUrl: waitsGif,
                    fieldName: 'onlineWaitlistEnable',
                    eventType: 'type_HomeOnlineWaitlist',
                    backGroundColor: '#E0EDF2',
                    enable: 0,
                    rightName: this.$t('waitingOrders'),
                    url: `https://wait.fronttab.com/#/wait/mid-`,
                    functionSwitch: 'waitList'
                },
                {
                    id: 6,
                    title: this.$t('reserveLocation'),
                    remark: 'Good taste',
                    imgUrl: reservationImg,
                    fieldName: 'onlineReservationEnable',
                    eventType: 'type_HomeOnlineReservation',
                    rightName: this.$t('reservationOrders'),
                    backGroundColor: '#E1EDB5',
                    enable: 0,
                    url: `https://reserve.fronttab.com/pbee/pages/reservation?mid=`,
                    functionSwitch: 'reservation'
                }
            ];

            if (filterLocal(window.location.hostname, ['localhost', 'dev.zbs.fronttab.com'])) {
                entranceArr = entranceArr.map((item) => {
                    if (item.functionSwitch === 'waitList') {
                        item.url = `https://dev.zbs.fronttab.com/#/wait/mid-`;
                    } else if (item.functionSwitch === 'reservation') {
                        item.url = `https://dev.zbs.fronttab.com/pbee/pages/reservation?mid=`;
                    }
                    return item;
                });
            } else if (this.domainList.includes(window.location.hostname)) {
                entranceArr = entranceArr.map((item) => {
                    if (item.functionSwitch === 'waitList') {
                        item.url = `${window.location.origin}/#/wait/mid-`;
                    } else if (item.functionSwitch === 'reservation') {
                        item.url = `${window.location.origin}/pbee/pages/reservation?mid=`;
                    }
                    return item;
                });
            }
            entranceArr = entranceArr
                .filter((tiem) => {
                    return this.functionSwitch[tiem.functionSwitch];
                })
                .filter((v) => this.merchantInfo?.diningStyleVO?.[v.fieldName]);
            return entranceArr;
        },
        homeImage() {
            // 服务端有可能会下发null
            // 这里进行判断为null，为null赋值为空字符串
            return this.merchantInfo.homePageImg ? this.merchantInfo.homePageImg : '';
        },
        isPopupShow() {
            return !this.isOpeningHours;
        },
        couponVisible() {
            return this.merchantInfo.couponOoShowType == 1 || (this.merchantInfo.couponOoShowType == 2 && this.userInfo?.id);
        }
    },
    watch: {
        merchantDetail: {
            handler(newVal, oldVal) {
                if (!oldVal) return; //初始化时不执行，数据真正更新时才执行
                const timer = setInterval(() => {
                    if (this.$refs['CunponModal'] && (this.announcement || (!this.merchantInfo.giftPromoBannerEnable && this.couponList.length > 0 && this.couponVisible))) {
                        this.$refs['CunponModal'].visible = true;
                        // this.showCouponBottom = false;
                        this.showFooter = this.couponList.length > 0;
                        clearInterval(timer);
                    } else {
                        clearInterval(timer);
                    }
                });
            },
            deep: true,
            immediate: true
        },
        newEntranceArr: {
            handler(newVal, oldVal) {
                if (newVal) {
                    if (newVal.length == 1 && !this.isInOrder) {
                        this.goUrl(newVal[0]);
                    }
                }
            }
        }
    },
    mounted() {
        
    },
    async activated() {
        this.getWaitListDetail();
        this.getUserList();
        // this.initData();
        // 优惠券列表

        if (isFirstShow) {
            isFirstShow = false;
        } else {
        }
    },
    // 底部导航栏点击事件
    /* TODO: onTabItemTap not available in Vue 3 SPA */
    onTabItemTap(e) {
        this.$gtagFun('type_TabHome');
    },
    methods: {
        setOrderMode(...args) { return useMerchaStore().setOrderMode(...args) },
        setExpectedPickupTime(...args) { return useMerchaStore().setExpectedPickupTime(...args) },
        setTakeoutTime(...args) { return useMerchaStore().setTakeoutTime(...args) },
        setMerchantInfo(...args) { return useMainStore().setMerchantInfo(...args) },
        getUserDetail(...args) { return useMainStore().getUserDetail(...args) },
        getLanguageList(...args) { return useLanguageStore().getLanguageList(...args) },
        fetchOpeningHours(...args) { return useMerchaStore().fetchOpeningHours(...args) },
        getOnlineSetting(...args) { return useMerchaStore().getOnlineSetting(...args) },
        getMerchantFunction(...args) { return useSettingStore().getMerchantFunction(...args) },
        async goUrl(item) {
            this.$gtagFun(`type_Home_${item.fieldName}`);
            this.setOrderMode(item.id);
            const { pauseBusinessType, orderAheadEnable } = this.merchantInfo;

            // 选择外卖，没有填写地址
            if (this.takeOutHandle(item.id)) {
                this.$router.push({ path: '/pos/address/index', query: { select: 2 } });
                return;
            }

            // 不在营业时间，点击了就餐方式, 开启提前点餐, 没有选择预约时间, 没有暂停营业
            if (this.isPopupShow && this.handleData(item.id) && orderAheadEnable && !this.appointmentTime && pauseBusinessType !== 1) {
                const intervalTime = item.id == 2 ? await this.getOnlineOrderDistanceCheck() : await this.getOrderSetting();
                this.popupShow = true;
                return;
            }
            // 根据字段名判断操作类型
            if (item.fieldName === 'onlineWaitlistEnable' || item.fieldName === 'onlineReservationEnable') {
                this.navigateToWebView(item);
            } else {
                // 更新就餐方式

                // 选择外卖并且不在营业时间，后台未开启预定点餐时
                if (item.id === 2 && !this.isOpeningHours && !this.merchantInfo.orderAheadEnable) {
                    this.restingPopupShow = true;
                    return;
                }

                // 处理其他操作类型的导航
                this.navigateToUrl(item);

                // 登录用户上传就餐方式到服务端
                if (this.isLogin) {
                    const data = {
                        dingStyleId: item.id,
                        merchantId: this.merchantDetail.merchantId
                    };
                    this.updateDingStyle(data);
                }
            }
        },
        navigateToWebView(item) {
            this.$router.push({
                path: '/pos/webview/index',
                query: {
                    title: item.title,
                    webViewSrc: item.url + this.mId,
                    rightName: item.rightName,
                    type: item.id
                }
            });
        },
        navigateToUrl(item) {
            this.$router.push({ path: item.url, query: item.param });
        },
        async initData() {
            showLoadingToast({ message: this.$t('loading'), forbidClick: true, duration: 0 });
            try {
                // 已登录 并没有选择过就餐方式
                if (this.isLogin && !this.orderMode) {
                    this.initOrderMode();
                }
                // await 后续的函数都依赖于接口返回的merchantId
                // 初始化商家配置数据
                await this.getMerchantId();
                // 获取商家前台设置
                await this.getOnlineSettingAndSetDefaultLang();
                await Promise.allSettled([
                    // 初始化多语言
                    this.getLanguageList()
                    // 初始化就餐方式
                    // this.isCloseCart()
                ]);
            } finally {
                closeToast();
            }
        },
        /** 获取商户信息 */
        async getMerchantId() {
            try {
                const res = await get_merchant_id(this.mId);
                const { merchantId, isDel } = res.data;
                // 如果isDel = 1 说明门店已注销，跳转到注销页面
                if (isDel == 1) {
                    this.$router.replace('/pos/accountCancel/accountCancel');
                }
                this.merchantId = merchantId;
                const MEASUREMENT_ID = JSON.parse(localStorage.getItem('MEASUREMENT_ID'));
                // console.log("储存的MEASUREMENT_ID为：", window.localStorage.getItem("MEASUREMENT_ID"));
                localStorage.setItem('accountId', JSON.stringify(res.data.accountId));
                gtag('js', new Date());
                gtag('config', MEASUREMENT_ID, {
                    debug_mode: true,
                    update: true,
                    mid: this.mId, //商家id
                    accountId: JSON.parse(localStorage.getItem('accountId')),
                    code: 'product', // 项目标识
                    codeType: 'ordering',
                    custom_map: {
                        dimension3: 'mid',
                        dimension4: 'code',
                        dimension5: 'codeType',
                        dimension6: 'accountId'
                    }
                });
                gtag('event', 'merchantFilter', {
                    mid: this.mId
                });
                gtag('event', 'codeFilter', {
                    code: 'product'
                });
                gtag('event', 'codeTypeFilter', {
                    codeType: 'ordering'
                });
                gtag('event', 'accountIdFilter', {
                    accountId: JSON.parse(localStorage.getItem('accountId'))
                });
            } catch (e) {
                //TODO handle the exception
                console.log('获取商户信息失败');
            }
        },
        // 获取商家线上配置并设置默认语言
        async getOnlineSettingAndSetDefaultLang() {
            try {
                if (!this.merchantId) return;
                await this.getOnlineSetting(this.merchantId);
            } catch (e) {
                //TODO handle the exception
                console.log('获取商家线上配置失败');
            }
        },
        async updateDingStyle(data) {
            const res = await update_ding_style(data).catch((err) => {
                console.log('update_ding_style');
            });
        },
        // 判断用户是否点击就餐方式
        handleData(num) {
            let arr = [2, 3, 4];
            return arr.some((v) => v == num);
        },
        // 判断用户是否选择地址
        takeOutHandle(num) {
            return num === 2 && !this.deliveryAddress.mapDetail;
        },
        // 初始化就餐方式
        async initOrderMode() {
            try {
                const res = await this.getUserDetail();
                // 更新就餐方式
                if (res.data.lastDingStyle) {
                    this.setOrderMode(res.data.lastDingStyle);
                }
            } catch (e) {
                //TODO handle the exception
            }
        },
        openCouponModal() {
            this.triggeringCoupons = true;
            this.$refs['CunponModal'].visible = true;
            // this.showCouponBottom = false;
        },
        cancelFun() {
            this.$refs['CunponModal'].visible = false;
            // this.showCouponBottom = true;
        },
        jumpToFun() {
            this.$refs['CunponModal'].visible = false;
            // this.showCouponBottom = true;

            this.goUrl(this.newEntranceArr[0]);
        },
        // 优惠券列表
        getCoupon(callback) {
            callback && callback();
        },
        // 样式动态
        getClass(index) {
            const length = this.newEntranceArr.length;
            switch (length) {
                case 5:
                    return index < 2 ? 'box-small' : 'grid-box-normal';
                case 4:
                    return 'box-normal';
                case 3:
                    return index == 0 ? 'box-big' : 'box-normal';
                default:
                    return 'box-big';
            }
        },
        getUserList() {
            if (this.isLogin) {
                get_current_num({
                    merchantId: this.merchantDetail.merchantId,
                    mobile: this.userInfo.mobile
                }).then((res) => {
                    this.waitCountNow = res.data;
                });
            }
        },
        getWaitListDetail() {
            get_waitList_detail({
                mId: this.mId
            }).then((res) => {
                let ticketTypeInfoList = res.data?.ticketTypeInfoList;
                let num = 0;
                ticketTypeInfoList?.map((item) => {
                    num += item.waitCount;
                });
                this.waitTotalCount = num;
            });
        },
        /** 获取订单配置 */
        async getOrderSetting() {
            const res = await orderSettingBase({
                merchantId: this.merchantInfo.merchantId
            });
            this.setExpectedPickupTime(res.data.estimatesTime);
            return res.data?.estimatesTime;
        },
        /** 获取外卖配送时间 */
        async getOnlineOrderDistanceCheck() {
            const res = await onlineOrderDistanceCheck({
                merchantId: this.merchantInfo.merchantId,
                userAddr: this.deliveryAddress.mapDetail
            });
            this.setTakeoutTime(res.data);
            return res.data;
        }
    }
};
</script>

<style lang="scss" scoped>
.home {
    height: 100vh;
    position: relative;
    .coupon {
        padding: 0 15px;
    }
    .contentWrp {
        width: 100%;
        // padding: 26.5px 22.5px 55.5px;
        padding: 15px 15px 0;
        display: flex;
        // display: grid;
        grid-template-columns: calc(100% * (160px / 330px)) calc(100% * (160px / 330px));
        /* 两列，自动宽度 */
        grid-template-rows: 67.5px;
        /* 设置行高为50px */
        // gap: calc(100% * (10px / 330px));
        grid-row-gap: calc(100% * (10px / 330px));
        flex-wrap: wrap;
        justify-content: space-between;
        box-sizing: border-box;
        background: #fff;
        position: relative;
        border-top-left-radius: 20px;
        border-top-right-radius: 20px;

        .just-two {
            display: flex;
            gap: 10px;
            flex-direction: column;
        }

        &--liWrp {
            // flex: 0.5;
            display: inline-block;
            width: calc(100% * (105px / 330px));
            height: 95px;
            border-radius: 20px;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            box-sizing: border-box;
            background-color: #f5f5f8;

            .image {
                width: 30px;
                height: 30px;
                padding: 0;
                margin-bottom: 8px;
            }

            .aTitle {
                width: 100%;
                white-space: nowrap;
                text-overflow: ellipsis;
                overflow: hidden;
                color: #ffffff;
                text-align: center;
                padding: 0 5.5px;
                box-sizing: border-box;
            }

            .title {
                font-size: 16px;
                font-weight: 500;
                color: #ffffff;
                line-height: 22px;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: el;
            }

            .remark {
                font-size: 12px;
                color: #999999;
                font-weight: 400;
                line-height: 17px;
            }
        }

        &--liWrp2 {
            // flex: 0.5;
            display: inline-block;
            width: calc(100% * (160px / 330px));
            height: 95px;
            border-radius: 20px;
            display: flex;
            align-items: center;
            justify-content: center;
            box-sizing: border-box;
            background-color: #ffffff;

            &:nth-child(2n) {
                margin-right: 0;
            }

            .image {
                width: 30px;
                height: 30px;
                padding: 0;
                margin-right: 10px;
            }

            .title {
                font-size: 16px;
                font-weight: 500;
                color: #ffffff;
                line-height: 22px;
            }

            .remark {
                font-size: 12px;
                color: #999999;
                font-weight: 400;
                line-height: 17px;
            }
        }

        &--liWrp3 {
            // flex: 0.5;
            display: inline-block;
            width: 100%;
            height: 95px;
            border-radius: 20px;
            display: flex;
            align-items: center;
            justify-content: center;
            box-sizing: border-box;
            background-color: #ffffff;

            &:nth-child(2n) {
                margin-right: 0;
            }

            .image {
                width: 30px;
                height: 30px;
                padding: 0;
                margin-right: 10px;
            }

            .title {
                font-size: 16px;
                font-weight: 500;
                color: #ffffff;
                line-height: 22px;
            }

            .remark {
                font-size: 12px;
                color: #999999;
                font-weight: 400;
                line-height: 17px;
            }
        }

        .box-small {
            height: 67.5px;
            grid-column: 1;
            flex-direction: row;
            justify-content: flex-start;
            padding-left: calc(100% * (14px / 160px));
            grid-template-rows: calc(100% * (10px / 330px));

            .image {
                width: 40px;
                height: 40px;
                margin-right: calc(100% * (10px / 160px));
            }

            .title {
                font-size: 18px;
            }
        }

        .grid-box-normal {
            margin-bottom: 0;

            &:not(.grid-box-normal ~ .grid-box-normal) {
                grid-row: 1 / 3;
                grid-column: 2;
            }
        }

        .box-normal {
            .title {
                margin-top: 17.5px;
            }
        }

        .box-big {
            .image {
                margin-right: 20px;
            }

            width: 100%;
            height: 155px;
            flex-direction: row;
            padding-left: calc(100% * (50px / 375px));
            justify-content: flex-start;
        }
    }

    .contentWrp2 {
        width: 100%;
        // padding: 26.5px 22.5px 55.5px;
        padding: 15px 15px 0;
        display: flex;
        // display: grid;
        grid-template-columns: calc(100% * (160px / 330px)) calc(100% * (160px / 330px));
        /* 两列，自动宽度 */
        grid-template-rows: 67.5px;
        /* 设置行高为50px */
        // gap: calc(100% * (10px / 330px));
        grid-row-gap: calc(100% * (10px / 330px));
        flex-wrap: wrap;
        justify-content: space-between;
        box-sizing: border-box;
        background: #fff;
        position: relative;
        border-top-left-radius: 20px;
        border-top-right-radius: 20px;

        .just-two {
            display: flex;
            gap: 10px;
            flex-direction: column;
        }

        &--liWrp {
            // flex: 0.5;
            display: inline-block;
            width: calc(100% * (160px / 330px));
            height: 95px;
            border-radius: 20px;
            display: flex;

            align-items: center;
            justify-content: center;
            box-sizing: border-box;
            background-color: #f5f5f8;
            position: relative;
            &:nth-child(2n) {
                margin-right: 0;
            }

            .image {
                width: 30px;
                height: 30px;
                padding: 0;
                margin-right: 10px;
            }

            .title {
                font-size: 16px;
                font-weight: 500;
                color: #000000;
                line-height: 22px;
            }

            .remark {
                font-size: 12px;
                color: #999999;
                font-weight: 400;
                line-height: 17px;
            }

            .countIcon {
                background-color: #f55a56;
                color: #fff;
                width: 20px;
                height: 20px;
                position: absolute;
                right: 0;
                top: 0;
                display: flex;
                justify-content: center;
                align-items: center;
                border-radius: 25px;
            }
        }

        &--liWrp2 {
            // flex: 0.5;
            display: inline-block;
            width: 100%;
            height: 95px;
            border-radius: 20px;
            display: flex;
            position: relative;
            align-items: center;
            justify-content: center;
            box-sizing: border-box;
            background-color: #f5f5f8;

            &:nth-child(2n) {
                margin-right: 0;
            }

            .image {
                width: 30px;
                height: 30px;
                padding: 0;
                margin-right: 10px;
            }

            .title {
                font-size: 16px;
                font-weight: 500;
                color: #000000;
                line-height: 22px;
            }

            .remark {
                font-size: 12px;
                color: #999999;
                font-weight: 400;
                line-height: 17px;
            }

            .countIcon {
                background-color: #f55a56;
                color: #fff;
                width: 20px;
                height: 20px;
                position: absolute;
                right: 0;
                top: 0;
                display: flex;
                justify-content: center;
                align-items: center;
                border-radius: 25px;
            }
        }

        .box-small {
            height: 67.5px;
            grid-column: 1;
            flex-direction: row;
            justify-content: flex-start;
            padding-left: calc(100% * (14px / 160px));
            grid-template-rows: calc(100% * (10px / 330px));

            .image {
                width: 40px;
                height: 40px;
                margin-right: calc(100% * (10px / 160px));
            }

            .title {
                font-size: 18px;
            }
        }

        .grid-box-normal {
            margin-bottom: 0;

            &:not(.grid-box-normal ~ .grid-box-normal) {
                grid-row: 1 / 3;
                grid-column: 2;
            }
        }

        .box-normal {
            .title {
                margin-top: 17.5px;
            }
        }

        .box-big {
            .image {
                margin-right: 20px;
            }

            width: 100%;
            height: 155px;
            flex-direction: row;
            padding-left: calc(100% * (50px / 375px));
            justify-content: flex-start;
        }
        .viewText {
            display: flex;
            flex-direction: column;

            .queues {
                color: #666666;
                line-height: 19.5px;
            }
        }
    }
}

.copyright {
    width: 100%;
    text-align: center;
    font-size: 11px;
    color: #d5d5d5;
    margin-top: 43px;
    line-height: 15.5px;
}
.cunponClass {
    position: fixed;
    bottom: 56px;
    left: 0;
}
</style>
