<template>
    <div>
        <NavBar :title="$t('pickupMethod')" :showCloseIcon="true" :isGoBack="false" @goBack="navBarGoBackFun"></NavBar>
        <div class="repast">
            <template v-if="!orderConfirm">
                <div class="repast--store">
                    <img class="image" src="@/assets/images/common/merchant_icon.png" alt="store icon" />
                    <div class="">
                        <div class="repast--store--name">{{ merchantDetail.merchantName }}</div>
                        <div class="repast--store--address">{{ merchantDetail.address }}</div>
                    </div>
                </div>
                <div class="repast--list">
                    <div
                        class="repast--itme"
                        :class="{ active: activeId == item.id }"
                        v-for="(item, index) in uselanguageDiningList"
                        :key="index"
                        @click="repastway(item.id)"
                    >
                        <img class="image" :src="`${activeId == item.id ? item.activeWayImgUrl : item.wayImgUrl}`" alt="time icon" />
                        <div class="title">{{ item.name }}</div>
                    </div>
                </div>
                <!-- 就餐方式为外卖时显示 -->
                <template v-if="activeId === 2">
                    <div class="repast--address" @click="toAdders">
                        <div class="repast--title">{{ $t('shippingAddress') }}</div>
                        <Liner />
                        <div class="addres">
                            <div role="button" class="addres--content">
                                <template v-if="deliveryAddress?.mapDetail">
                                    <div class="contact u-line-2" v-if="deliveryAddress.consigneeName">{{ deliveryAddress.consigneeName }}</div>
                                    <div class="detail u-line-2">{{ deliveryAddressComputed }}</div>
                                </template>
                                <template v-else>
                                    <div class="placeholder">{{ $t('selectShippingAddress') }}</div>
                                </template>
                            </div>
                            <div class="icon-edit" v-show="deliveryAddress?.mapDetail">
                                <img class="image" src="@/assets/images/address/edit.png" alt="right arrow icon" />
                            </div>
                            <div class="icon-right" v-show="!deliveryAddress?.mapDetail">
                                <img class="image" src="@/assets/images/common/icon_right.png" alt="right arrow icon" />
                            </div>
                        </div>
                    </div>
                </template>
            </template>
            <template v-if="isFetchFoodSection">
                <div class="when-box">
                    <div class="repast--title">{{ takeMealsText }}</div>
                    <div class="radio--container" :class="disable">
                        <Radio 
                            v-model="radiovalue" 
                            class="optional" 
                            v-for="item in visibleRadiolist" 
                            :key="item.id" 
                            :item="item" 
                            :isShow="item.isShow" 
                            @radio-click="radioClick" />
                    </div>
                </div>
            </template>
        </div>
        <div class="footer" :class="disable" @click="confirm">
            <div class="footer--container">
                <span class="text">{{ $t('confirm') }}</span>
            </div>
        </div>
        <!-- 时间选择弹框 -->
        <u-picker
            ref="timePicker"
            :show="pickerShow"
            :columns="columns"
            :cancelText="$t('cancel')"
            :confirmText="$t('confirm')"
            @confirm="pickerConfirm"
            @cancel="pickerShow = false"
            @change="changeHandler"
        ></u-picker>
        <!-- 登录信息超时弹窗 -->
        <DatePopup ref="DatePopup" :activeId="activeId" @confirmTime="confirmTime"></DatePopup>
        <LoginTimeoutModal />
    </div>
</template>

<script>
import NavBar from '@/components/NavBar/NavBar.vue';
import LoginTimeoutModal from '@/components/LoginTimeoutModal/LoginTimeoutModal.vue';
import dayjs from 'dayjs';
import Radio from './components/Radio.vue';
import { update_ding_style } from '@/api/modules/home.js';
import { get_address_list } from '@/api/modules/address.js';
import { orderSettingBase } from '@/api/modules/order.js';
import DatePopup from './components/DatePopup.vue';
import { convertToTimeStringInTimezone, zoneDate } from '@/utils/time.js';
import { onlineOrderDistanceCheck } from '@/api/modules/address.js';
import Liner from '@/components/Liner/Liner.vue';
import { useMainStore } from '@/store'
import { useMerchaStore } from '@/store/mercha'
import { useLanguageStore } from '@/store/language'
import { useSettingStore } from '@/store/setting'
import { useGlobalStore } from '@/store/global'

export default {
    components: {
        NavBar,
        LoginTimeoutModal,
        Radio,
        DatePopup,
        Liner
    },
    data() {
        return {
            // 单选列表
            radiolist: [
                {
                    label: this.$t('newCustomTime'),
                    time: '',
                    isShow: 1,
                    id: 2
                }
            ],
            // 单选值
            radiovalue: 1,
            // 时间选择列表
            timeList: [],
            // 外卖地址
            addresInfo: {
                floor: '请添加收货地址'
            },
            // 控制显示时间选择框
            pickerShow: false,
            // 预计接单时间
            estimatesTime: 0,
            // 预定时间
            appointmentTime: 0,
            // 选中的就餐方式
            activeId: 0,
            // 订单确认页进入
            orderConfirm: false,
            // 外卖配送时间
            takeoutTime: 0,
            //是否是支付页面跳转过来的
            isPay: false,
            clear: false
        };
    },
    computed: {
        merchantInfo() { return useMainStore().merchantInfo },
        isLogin() { return useMainStore().isLogin },
        orderBasicSettings() { return useSettingStore().orderBasicSettings },
        cart() { return useMainStore().cart },
        weekAvailableTimeVO() { return useMerchaStore().weekAvailableTimeVO },
        timeListData() { return useMerchaStore().timeListData },
        diningStyleVO() { return useMainStore().diningStyleVO },
        orderMode() { return useMainStore().orderMode },
        openingHours() { return useMainStore().openingHours },
        deliveryAddress() { return useMainStore().deliveryAddress },
        isOpeningHours() { return useMainStore().isOpeningHours },
        businessHours() { return useMerchaStore().businessHours },
        uselanguageDiningList() { return useLanguageStore().uselanguageDiningList },
        merchantDetail() { return useMainStore().merchantDetail },

        intervalTime() {
            let time = this.estimatesTime;
            if (this.activeId === 2) {
                time = this.takeoutTime;
            }
            return time;
        },
        /** 是否显示取餐时间 */
        isFetchFoodSection() {
            const { pauseBusinessType } = this.merchantInfo;
            // 当选中外卖时或开启提前点餐显示下方选择时间
            if ((+this.merchantInfo.orderAheadEnable || this.orderConfirm) && pauseBusinessType !== 1) {
                return true;
            }
            return false;
        },
        takeMealsText() {
            return this.activeId === 2 ? this.$t('deliveryTime') : this.$t('whenTime');
        },
        // 第一列数据
        columns() {
            let newArr = [];
            newArr.push(this.businessHours);
            // 第二个元素：当前时间的分，每一项加上 20 分钟
            newArr.push([...this.timeList]);
            return newArr;
        },
        disable() {
            if (!this.deliveryAddress?.mapDetail && this.activeId === 2) {
                return 'disable';
            }
            return '';
        },
        deliveryAddressComputed() {
            let address = '';
            if (this.deliveryAddress.mapDetail && this.deliveryAddress.mapTitle) {
                // 如果mapDetail包含完整的mapTitle,则不显示mapTitle
                if (this.deliveryAddress.mapDetail.includes(this.deliveryAddress.mapTitle)) {
                    address = this.deliveryAddress.mapDetail;
                } else {
                    address = this.deliveryAddress.mapTitle + this.deliveryAddress.mapDetail;
                }
            }
            const floor = this.deliveryAddress.floor ?? '';
            const buildingName = this.deliveryAddress.buildingName ?? '';
            return address + floor + buildingName;
        },
        visibleRadiolist() {
            // if (this.activeId === 2) {
            //     return this.radiolist.filter((item) => item.id !== 1);
            // }
            return this.radiolist;
        }
    },
    created() {
        this.radiolist.unshift({
            label: this.$t('orderNow', { min: this.orderBasicSettings?.estimatesTime || 0 }),
            time: this.$t('estimated'),
            isShow: 1,
            id: 1
        });
    },
    watch: {
        // 地址发生改变重新调用初始化函数
        deliveryAddress: {
            handler(newval, oldval) {
                this.initData();
            },
            deep: true
        },
        // 监听营业时间是否发生改变
        isOpeningHours: {
            handler(newval, oldval) {
                // 如果未营业关闭立刻点餐
                if (!newval) {
                    let [val1] = this.radiolist;
                    val1.isShow = 0;
                }
            },
            deep: true
        },
        activeId: {
            handler(newval, oldval) {
                this.radiolist.forEach((item) => {
                    if (item.id === 1) {
                        item.label = this.activeId === 2 ? this.$t('immediate') : this.$t('orderNow', { min: this.orderBasicSettings?.estimatesTime || 0 });
                    }
                });
            },
            deep: true
        }
    },
    mounted() {
        const q = this.$route.query || {};
        let option = { ...q };
        if (q.query != null) {
            if (typeof q.query === 'string') {
                try {
                    const parsed = JSON.parse(decodeURIComponent(q.query));
                    if (parsed && typeof parsed === 'object') {
                        option = { ...option, ...parsed };
                    }
                } catch (e) {
                    /* 沿用扁平 q */
                }
            } else if (typeof q.query === 'object') {
                option = { ...option, ...q.query };
            }
        }
        if (option.confirm ?? q.confirm) {
            this.orderConfirm = option.confirm ?? q.confirm;
        }
        if (this.orderMode) {
            this.activeId = this.orderMode;
        } else {
            const first = this.uselanguageDiningList?.[0];
            this.activeId = first?.id ?? 0;
        }
        const payFlag = option.pay ?? q.pay;
        if (payFlag !== undefined && payFlag !== '') {
            this.isPay = payFlag == 1 || payFlag === true || payFlag === 'true';
        }
        const clearFlag = option.clear ?? q.clear;
        if (clearFlag !== undefined && clearFlag !== '') {
            this.clear = clearFlag;
        }
        this.initData();
    },
    methods: {
        setOrderMode(...args) { return useMerchaStore().setOrderMode(...args) },
        setAppointmentTime(...args) { return useMerchaStore().setAppointmentTime(...args) },
        setPresenTime(...args) { return useMerchaStore().setPresenTime(...args) },
        setTakeoutTime(...args) { return useMerchaStore().setTakeoutTime(...args) },
        setExpectedPickupTime(...args) { return useMerchaStore().setExpectedPickupTime(...args) },
        getAppointmentTimeList(...args) { return useMerchaStore().getAppointmentTimeList(...args) },
        getOnlineSetting(...args) { return useMerchaStore().getOnlineSetting(...args) },
        getOrderSettingBase(...args) { return useSettingStore().getOrderSettingBase(...args) },
        setCartToStorage(...args) { return useMainStore().setCartToStorage(...args) },
        /** 初始化数据 方便使用async处理异步数据 */
        async initData() {
            this.getOrderSettingBase(this.merchantInfo.merchantId);
            await this.getOnlineSetting();
            if (this.deliveryAddress?.mapDetail) {
                await this.getOnlineOrderDistanceCheck();
            }
            // this.getTimeList()
            await this.getOrderSetting();
            this.getAppointmentTimeList(this.intervalTime);
            const timePicker = this.$refs.timePicker;
            if (timePicker?.setColumnValues && this.timeListData?.[0]) {
                timePicker.setColumnValues(1, this.timeListData[0]);
            }
            this.fetchRadiolist();
        },
        // 切换取餐方式
        repastway(id) {
            this.activeId = id;
            this.radiolist.forEach((item) => {
                if (item.id === 2) {
                    if (Number(id) === 2) {
                        //外卖
                        item.label = this.$t('newCustomTime_2');
                    } else {
                        item.label = this.$t('newCustomTime');
                    }
                }
            });

            this.getAppointmentTimeList(this.intervalTime);
            this.fetchRadiolist();
        },
        // 点击单选框
        radioClick(val) {
            if (val == 2) {
                this.$refs['DatePopup'].visible = true;
                // this.pickerShow = true;
                // 获取上次选择的日期的下标
                // let dayIndex = this.$refs.timePicker.innerIndex[0];
                // // 更改为上次选择的日期对应的时间表
                // this.$refs.timePicker?.setColumnValues(1, this.timeListData[0]);
            }
        },
        // 自选时间变化
        changeHandler(e) {
            let { availableType } = this.merchantInfo.businessTimeSettingVO;
            let i = availableType == 1 ? 0 : 1;
            let { columnIndex, index, picker } = e;
            // 当第一列值发生变化时，变化第二列(后一列)对应的选项
            if (columnIndex === 0) {
                // 根据日期为星期几更改为对应的时间表
                picker?.setColumnValues(1, this.timeListData[index]);
            }
        },
        /** 获取地址列表 */
        async getAddresList() {
            const res = await get_address_list();
            let [data] = res.data.filter((v) => v.isDefault);
            this.addresInfo = data;
        },
        /** 获取订单配置 */
        async getOrderSetting() {
            const res = await orderSettingBase({
                merchantId: this.merchantInfo.merchantId
            });
            this.estimatesTime = res.data.estimatesTime;
            this.setExpectedPickupTime(res.data.estimatesTime);
        },
        // 时间选择弹框确认按钮
        pickerConfirm(e) {
            // 获取月 日
            let [month, day] = e.value;
            // 获取年
            let year = dayjs().year() + '-';
            // 整合时间方便转为时间戳
            let date = year + month.replace(/今天|明天|Today|Tomorrow|Hoy|Mañana/g, '') + ' ' + day;
            // 修改自选时间
            let [val1, val2] = this.radiolist;
            const today = month.length === 6 ? month.slice(0, 2) : month;
            val2.time = `${today} ${day}`;
            // 修改预定时间
            this.appointmentTime = convertToTimeStringInTimezone({ timeString: date, format: 'YYYY/M/D hh:mm A' });
            // 关闭时间选择框
            this.pickerShow = false;
        },
        confirmTime(e) {
            let [val1, val2] = this.radiolist;
            const today = e.month.length === 6 ? e.month.slice(0, 2) : e.month;
            val2.time = `${today} ${e.day}`;
            let year = dayjs().year() + '-';
            // 整合时间方便转为时间戳
            let date =
                e.month.replace(/今天|明天|Today|Tomorrow|Hoy|Mañana/g, '').length > 6 ? e.month + ' ' + e.day : year + e.month.replace(/今天|明天|Today|Tomorrow|Hoy|Mañana/g, '') + ' ' + e.day;
            this.appointmentTime = convertToTimeStringInTimezone({ timeString: date, format: 'YYYY/M/D hh:mm A' });
            // 关闭时间选择框
            this.$refs['DatePopup'].visible = false;
        },
        // 获取取餐时间
        fetchRadiolist() {
            let [val1, val2] = this.radiolist;
            let interval = zoneDate().add(this.intervalTime, 'minute').format('hh:mm A');
            val1.time = `${this.$t('estimated')} ${interval}`;

            let str = '';
            // 获取时间选择器的默认值
            const picker = this.$refs.timePicker;
            const innerIndex = picker?.innerIndex;
            if (Array.isArray(innerIndex) && innerIndex.length >= 2) {
                const [columns, timeListData] = innerIndex;
                const day = this.columns?.[0]?.[columns];
                const time = this.timeListData?.[columns]?.[timeListData];
                if (day && time) {
                    val2.time = `${day} ${time}`;
                }
            }
            this.appointmentTime = zoneDate().add(this.intervalTime, 'minute').valueOf();
        },
        //返回
        navBarGoBackFun(payInfo) {
            if (this.isPay) {
                const globalPay = useGlobalStore().payInfo;
                payInfo = payInfo && Object.keys(payInfo).length ? payInfo : globalPay;
                payInfo.payOrderInfo.estimatesTime = payInfo.appointmentTime;
                payInfo.payOrderInfo.appointmentTime = payInfo.appointmentTime;
                this.toPaymentMethodPage(payInfo);
            } else {
                this.back();
            }
        },
        back() {
            if (this.orderConfirm) {
                // this.historyBack()
                this.$router.back();
            } else {
                this.$router.push({
                    path: '/pos/order/index',
                    query: {
                        channelOrderingId: this.activeId
                    }
                });
            }
        },
        //打开支付页面
        toPaymentMethodPage(info) {
            let hostname = window.location.hostname;

            let path = btoa(encodeURIComponent(JSON.stringify(info).replace(/%/g, '%25')));
            let base = 'https://www.fronteats.com/product/';
            if (/^(\d{1,3}\.){3}\d{1,3}$/.test(hostname)) {
                base = window.location.origin + '/';
            } else if (hostname.includes('zbs.fronttab.com')) {
                base = info.domain;
            }
            window.location.replace(`${base}#/pos/paymentMethod/index?info=${path}`);
        },
        // 确认事件
        confirm() {
            // 保存当前选中的就餐方式
            if (this.activeId !== 0) {
                this.setOrderMode(this.activeId);
                if (this.isLogin) this.updateUserOrderMuan(this.activeId);
            }
            if (this.radiovalue === 1) {
                this.setAppointmentTime('');
                this.setPresenTime('');
                if (this.activeId === 2) {
                    this.setPresenTime(this.appointmentTime);
                }
            } else {
                this.setPresenTime('');
                this.setAppointmentTime(this.appointmentTime);
            }
            const globalStore = useGlobalStore();
            let info = {
                ...(globalStore.payInfo && typeof globalStore.payInfo === 'object' ? globalStore.payInfo : {}),
                appointmentTime: this.appointmentTime,
                orderMode: this.activeId
            };
            const cart = this.cart.map((item) => {
                item.mealStatus = 0;
                return item;
            });
            this.setCartToStorage(cart);
            useGlobalStore().setPayInfo(info);

            if (this.isPay) {
                this.navBarGoBackFun(info);
            } else {
                this.back();
            }
        },
        // 前往地址列表
        toAdders() {
            this.$router.push({
                path: '/pos/address/index',
                query: {
                    select: 2
                }
            });
        },
        /** 获取外卖配送时间 */
        async getOnlineOrderDistanceCheck() {
            const res = await onlineOrderDistanceCheck({
                merchantId: this.merchantInfo.merchantId,
                userAddr: this.deliveryAddress.mapDetail
            });
            this.takeoutTime = res.data;

            this.setTakeoutTime(res.data);
        },
        // 更新用户选择的就餐方式
        async updateUserOrderMuan(dingStyleId) {
            const data = {
                dingStyleId,
                merchantId: this.merchantInfo.merchantId
            };
            const res = await update_ding_style(data);
        }
    }
};
</script>

<style lang="scss" scoped>
.repast {
    padding: 16px;
    min-height: 100vh;
    background-color: #f5f5f8;

    &--title {
        font-weight: bold;
        font-size: 14px;
        color: #333333;
    }
    &--store {
        margin-bottom: 27px;
        padding: 0 10px;
        display: flex;
        align-items: center;
        .image {
            margin-right: 15px;
            width: 36px;
            height: 36px;
        }
        &--name {
            font-size: 18px;
            color: #000000;
            font-weight: bold;
        }
        &--address {
            margin-top: 5px;
            font-size: 12px;
            color: #666666;
        }
    }

    &--list {
        display: flex;
        align-items: center;
        margin-bottom: 32px;
        overflow-x: auto;
        .title {
            width: 100%;
            white-space: nowrap;

            padding: 0 5.5px;
            box-sizing: border-box;
            text-align: center;
        }
    }

    &--itme {
        // width: 105px;
        flex: 1;
        height: 87.5px;
        margin-right: 9.5px;
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        border-radius: 15px;
        font-size: 16px;
        font-weight: bold;
        color: #000000;
        background-color: #ffffff;

        &:last-child {
            margin-right: 0;
        }

        & > .image {
            width: 30px;
            height: 30px;
            margin-bottom: 5px;
        }

        &.active {
            border: 1px solid #d4d0ff;
            color: #7469f4;
        }
    }
    &--address {
        margin-bottom: 10px;
        padding: 15px 10px 20px 10px;
        border-radius: 15px;
        background-color: #ffffff;
    }
}

.addres {
    display: flex;
    align-items: center;
    justify-content: space-between;

    &--content {
        flex: 1;
        min-width: 0;
        margin-right: 16px;

        & > .detail {
            font-size: 14px;
            color: #666666;
        }

        & > .contact {
            margin-bottom: 8px;
            font-size: 16px;
            font-weight: bold;
        }
    }
    .placeholder {
        color: #b9b9b9;
    }

    .icon-edit {
        width: 24px;
        height: 24px;

        & > .image {
            width: 100%;
            height: 100%;
        }
    }
    .icon-right {
        width: 13px;
        height: 13px;

        & > .image {
            width: 100%;
            height: 100%;
        }
    }
}

.ellipsis {
    overflow: hidden;
    /* 隐藏超出部分 */
    text-overflow: ellipsis;
    /* 显示省略号 */
    white-space: nowrap;
    /* 防止换行 */
}

.when-box {
    padding: 15px 10px;
    border-radius: 15px;
    background-color: #ffffff;
    .radio--container {
        > .optional:first-child {
            margin-right: 32px;
        }
    }
}

.footer {
    // width: 343px;
    width: 100%;
    max-width: 750px;
    height: 50px;
    padding: 0 20px;
    position: fixed;
    bottom: 31px;
    left: 50%;
    transform: translateX(-50%);
    font-size: 18px;
    font-weight: bold;
    box-sizing: border-box;

    &--container {
        padding: 12px;
        border-radius: 30px;
        background-color: #7469f4;
        text-align: center;
        .text {
            color: #fff;
        }
    }
}

.disable {
    pointer-events: none;
    filter: grayscale(100%);
}

.u-line-2 {
    overflow-wrap: break-word;
}

:v-deep .u-transition {
    background-color: red !important;
}
</style>
