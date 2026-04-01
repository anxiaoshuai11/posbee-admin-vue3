<template>
    <div class="detail">
        <NavBar :title="$t('orderDetail')" :isGoBack="false" @goBack="back"></NavBar>
        <div class="content">
            <div class="content--headerType">
                <div class="content--headerType--type" v-if="orderDetail.orderType">
                    <img class="img" :src="getOrderTypeImage(orderDetail.orderType)" alt="" />
                    <div class="title">{{ orderTypeFilter(orderDetail.orderType) }}</div>
                </div>
                <div :style="{ color: statusColor }">{{ orderStatusFilter(orderDetail.orderStatus) }}</div>
            </div>

            <div class="content--headerWrp">
                <div class="content--headerWrp-title" v-if="isMealNum">{{ orderDetail.ticketNum }}</div>
                <!-- <div class="content--headerWrp-title" v-if="orderDetail.orderStatus === 9">
                    {{ orderStatusFilter(orderDetail.orderStatus) }}
                </div> -->
                <div class="content--headerWrp-remark">
                    <div class="text" v-if="orderDetail.orderStatus != 1">{{ orderMoney }}</div>
                    <template v-if="showPayMoney">
                        <span class="text">{{ orderDetail.payStatus === 1 ? $t('amountDue') : $t('amountPaid') }}：</span>
                        <span class="price">${{ numberFilter(orderDetail.subTotal, "00") }}</span>
                    </template>
                    <div class="text mt-20" v-if="orderDetail.orderStatus === 9 && cancelDetail">
                        {{ $t('cancellationTime') }}: {{ intlDateTimeFormat({ timestamp: cancelDetail.createTime, format: 'MM/DD/YYYY hh:mm A' }) }}
                    </div>
                </div>
            </div>
            <div class="gril contact" v-if="orderDetail.orderType !== 2">
                <cell v-if="orderDetail.orderType != 14" :title="$t('pickupTime')" :text="orderDetail.formatTime"></cell>
                <cell :title="$t('contactInfo')" :text="`${orderDetail.username} / +1${phoneFormat(orderDetail.mobile) || ''}`"></cell>
            </div>
            <div class="gril contact" v-else>
                <cell :title="$t('deliveryTime')" :text="orderDetail.formatTime"></cell>
                <cell :title="$t('deliveryInfo')" :text="orderDetail.address"></cell>
                <cell :title="$t('contactInfo')" :text="`${orderDetail.username} / +1${phoneFormat(orderDetail.mobile)}`"></cell>
            </div>
            <div class="gril content--ulWrp">
                <div class="title">{{ $t('orderSummary') }}</div>
                <Item v-for="(item, index) in orderDetail.orderMealInfoVOList || []" :key="index" :meal="item"></Item>
            </div>
            <div class="gril price">
                <cell :title="$t('subTotal')">
                    <template #text>${{ numberFilter(orderDetail.mealAmount + orderDetail.modifierAmount, "00") }}</template>
                </cell>
                <cell :title="$t('redeemPoints')" v-if="orderDetail.discountAmount">
                    <template #text>-${{ numberFilter(yuanPrice(orderDetail.discountAmount, 2)) }}</template>
                </cell>
                <cell :title="$t('discountsAmount')" v-if="orderDetail.orderDiscount">
                    <template #text>-${{ yuanPrice(orderDetail.orderDiscount, 2) }}</template>
                </cell>
                <cell :title="$t('couponText')" v-if="orderDetail.couponDiscountPrice">
                    <template #text>-${{ yuanPrice(orderDetail.couponDiscountPrice, 2) }}</template>
                </cell>
                <!-- 服务费（需征税） -->
                <template v-for="item in orderDetail.taxServiceFeeList" :key="item.serviceFeeId">
                    <cell :title="`${item.serviceFeeName} ${item.feeType == 1 ? '(' + divideNums(item.feeRatio, 1000) + '%)' : ''}`">
                        <template #text>${{ numberFilter(item.serviceFeePrice) }}</template>
                    </cell>
                </template>
                <!-- originType为1代表是online -->
                <template v-if="orderDetail.originType == 1">
                    <template v-for="item in orderDetail.taxFeeVOList" :key="item.taxId">
                        <cell v-if="item.taxFee">
                            <template #title>{{ item.displayName ? item.displayName : item.isDiy ? item.taxName : $t(item.nameKey) }}({{ percentageFilter(item.rate) }})</template>
                            <template #text>${{ numberFilter(item.taxFee, "00") }}</template>
                        </cell>
                    </template>
                </template>
                <!-- originType为0代表是POS -->
                <cell :title="$t('tax')" v-if="orderDetail.originType == 0">
                    <template #text>${{ numberFilter(orderDetail.taxFee, "00") }}</template>
                </cell>
                <!-- 服务费 -->
                <template v-for="item in orderDetail.noTaxServiceFeeList" :key="item.serviceFeeId">
                    <cell :title="`${item.serviceFeeName} ${item.feeType == 1 ? '(' + divideNums(item.feeRatio, 1000) + '%)' : ''}`">
                        <template #text>${{ numberFilter(item.serviceFeePrice) }}</template>
                    </cell>
                </template>
                <cell v-if="orderDetail.boxFee">
                    <template #title>
                        {{ $t('packagingFee') }}
                        <span v-if="orderDetail.packFeePercent">({{ orderDetail.packFeePercent }}%)</span>
                    </template>
                    <template #text>${{ numberFilter(orderDetail.boxFee, "00") }}</template>
                </cell>
                <cell :title="$t('deliveryFee')" v-if="orderDetail.orderType === 2">
                    <template #text>${{ numberFilter(orderDetail.deliveryFee, "00") }}</template>
                </cell>
                <cell v-if="orderDetail.tip || orderDetail.tip == 0">
                    <template #title>
                        {{ $t('tip') }}
                        <span v-if="orderDetail.tipPercent || (orderDetail.tipPercent == 0 && orderDetail.tip == 0)">({{ orderDetail.tipPercent }}%)</span>
                    </template>
                    <template #text>${{ numberFilter(orderDetail.otherTipFee, "00") }}</template>
                </cell>
                <cell :title="$t('convFee')" v-if="orderDetail.convFee">
                    <template #text>${{ numberFilter(orderDetail.convFee, "00") }}</template>
                </cell>
                <cell v-if="orderDetail.transactionFee">
                    <template #title>
                        <div class="flex">
                            {{ $t(orderDetail.transactionFeeName) }}
                            <zb-tooltip placement="top-start" :content="$t('creditCardFee')">
                                <span style="font-size: 24px">&#9432;</span>
                            </zb-tooltip>
                        </div>
                    </template>
                    <template #text>${{ numberFilter(orderDetail.transactionFee, "00") }}</template>
                </cell>
                <Liner class="liner" />
                <cell>
                    <template #title>
                        <div class="subtotal">{{ $t('total') }}</div>
                    </template>
                    <template #text>
                        <div class="money">${{ numberFilter(orderDetail.subTotal) }}</div>
                    </template>
                </cell>
            </div>

            <div class="gril order">
                <cell :title="$t('orderNo')" :text="orderDetail.orderSn"></cell>
                <!-- <cell :title="$t('orderStatus')" :text="orderStatusFilter(orderDetail.orderStatus)"></cell> -->
                <!-- <cell :title="$t('diningMethod')" :text="orderTypeFilter(orderDetail.orderType)"></cell> -->
                <cell :title="$t('paymentStatus')" :text="$t(payStatusFilter(orderDetail.payStatus))"></cell>
                <cell :title="$t('paymentMethod')" v-if="orderDetail.payStatus !== 1" :text="$t(payTypeFilter(orderDetail.payType))"></cell>
                <cell :title="$t('orderTime')" :text="intlDateTimeFormat({ timestamp: orderDetail.createTime, format: 'MM/DD/YYYY hh:mm A' })"></cell>
            </div>
            <div class="gril remark" v-if="orderDetail.note">
                <!-- <cell :title="$t('remarks')" :text="orderDetail.note ? orderDetail.note : $t('noRemarks')"></cell> -->
                <div class="remark--title">{{ $t('remarks') }}</div>
                <div class="remark--content">{{ orderDetail.note ? orderDetail.note : $t('noRemarks') }}</div>
            </div>
        </div>
    </div>
</template>

<script>
import Item from './components/Item.vue';
import cell from './components/cell.vue';
import { get_order_detail, get_order_sn_info, order_cancel_reason_detail } from '@/api/modules/order.js';

const orderTypeImages = import.meta.glob('@/assets/images/order/orderType*.svg', { eager: true, import: 'default' })
import { showLoadingToast, closeToast } from 'vant';
// 导入过滤器函数
import { orderStatusFilter, payStatusFilter, numberFilter } from '@/utils/filter.js';
import Liner from '@/components/Liner/Liner.vue';
import NavBar from '@/components/NavBar/NavBar.vue';
import { intlDateTimeFormat, zoneDate } from '@/utils/time.js';
import { phoneFormat } from '@/utils/index';
import { divideNums } from '@/utils/calculate';
import { useMainStore } from '@/store'
import { useMerchaStore } from '@/store/mercha'
import { useLanguageStore } from '@/store/language'
import { useGlobalStore } from '@/store/global'
export default {
    components: {
        Item,
        cell,
        Liner,
        NavBar
    },
    data() {
        return {
            orderId: 0, // 订单ID
            tid: 0,
            // 订单详情
            orderDetail: {
                note: '', // 备注
                tip: 0, // 小费
                taxFee: 0, // 税
                convFee: 0, // 平台费用
                deliveryFee: 0, // 配送费
                subTotal: 0, // 总计价格
                discountAmount: 0, // 积分抵扣
                orderSn: '', // 订单号
                orderStatus: 0, // 订单状态 1 待接单 2 已接单 3 待取餐 4 已关闭 5 已完成 6 已取消
                orderType: 0, // 订单类型 2 自营外卖 3 门店自提 4 车道自提
                payStatus: 1, // 支付状态 1 未支付 2 已支付 3 退款中 4 部分退款 5 全部退款
                payType: 1, // 支付方式 1 到店付 2 信用卡支付
                mobile: '', // 联系电话
                username: '' // 用户姓名
            },
            // 是否是支付页进入
            pay: false,
            cancelDetail: null
        };
    },
    computed: {
        isLogin() { return useMainStore().isLogin },
        merchantInfo() { return useMainStore().merchantInfo },
        languageDiningList() { return useLanguageStore().languageDiningList },
        merchantDetail() { return useMainStore().merchantDetail },
        mId() { return useMainStore().mId },
        // 是否显示取餐号
        isMealNum() {
            let orderStatus = this.orderDetail?.orderStatus;
            // 1 待接单 9 已取消 不显示
            let orderArr = [1, 7, 9, 10];
            if (orderArr.includes(orderStatus)) {
                return false;
            }
            return true;
        },
        hineText() {
            let orderStatus = this.orderDetail?.orderStatus;
            let text;
            switch (orderStatus) {
                case 1:
                    text = this.$t('waitingForAccept');
                    break;
                default:
                    text = this.orderStatusFilter(orderStatus);
                    break;
            }
            return text;
        },
        showPayMoney() {
            // 未支付 并且已取餐
            if (this.orderDetail.payStatus == 1 && this.orderDetail.orderStatus == 6) {
                return true;
            }
            // 待接单且未支付 不显示待付金额
            let arr1 = [6, 7, 8, 9, 10];
            if (arr1.includes(this.orderDetail.orderStatus)) {
                return false;
            }
            if (this.orderDetail.payStatus == 1 && this.orderDetail.orderStatus == 1) {
                return false;
            }
            return true;
        },

        orderMoney() {
            let str = '';
            // 订单状态为 待接单
            if (this.orderDetail.orderStatus === 1) {
                str = this.$t('waitingForAccept');
            }
            // 订单状态为 已接单 已预定 制作中 待取餐
            let orderUndone = [2, 3, 4, 5];
            if (orderUndone.includes(this.orderDetail.orderStatus)) {
                if (this.orderDetail.orderType !== 2) {
                    str = this.$t('inStorePaymentMessage'); // 订单类型不是外卖
                } else {
                    str = this.$t('onlinePaymentMessage'); // 订单类型是外卖
                }
                // 支付状态不是未支付
                if (this.orderDetail.payStatus !== 1) {
                    str = '';
                }
            }
            // 订单状态为 已关闭
            if (this.orderDetail.orderStatus === 7) {
                str = this.$t('orderClosedMessage');
            }
            // 订单状态为 已完成
            let orderDone = [6, 8];
            if (orderDone.includes(this.orderDetail.orderStatus)) {
                str =
                    this.orderDetail.payStatus === 1
                        ? this.$t('inStorePaymentMessage') // 未支付
                        : this.$t('orderCompletedMessage'); // 已支付
            }
            // 订单状态为 已取消
            if (this.orderDetail.orderStatus === 9) {
                str = this.$t('orderCancelledSuccessfully');
            }
            // 订单状态为 处理中
            if (this.orderDetail.orderStatus === 10) {
                str = this.$t('orderawait');
            }
            return str;
        },
        statusColor() {
            let orderStatus = this.orderDetail?.orderStatus;
            if ([1, 2, 3, 4, 5, 10].includes(orderStatus)) {
                return '#61C893';
            } else if (orderStatus == 7) {
                return '#FF7B2F';
            } else {
                return '#333333';
            }
        }
    },
    mounted() {
        const q = this.$route.query || {};
        // Vue Router：query 一般为扁平参数；兼容 uni-app 风格 ?query=JSON 嵌套
        let option = { ...q };
        if (q.query != null) {
            if (typeof q.query === 'string') {
                try {
                    const parsed = JSON.parse(decodeURIComponent(q.query));
                    if (parsed && typeof parsed === 'object') {
                        option = { ...option, ...parsed };
                    }
                } catch (e) {
                    /* 非 JSON 时沿用扁平 q */
                }
            } else if (typeof q.query === 'object') {
                option = { ...option, ...q.query };
            }
        }
        this.orderId = option.orderId ?? q.orderId;
        this.tid = option.tid ?? q.tid;

        // 如果是支付页面进入，就有pay属性，pay变量用于判断回到上一页是否需要变成回到购物车
        if (option.pay || q.pay) {
            gtag('set', { page_location: '/product/pos/orderDetail/result' });
            gtag('set', { page_path: '/product/pos/payment/index' });
            // 手动发送 page_view 事件
            gtag('event', 'page_view');
            this.pay = option.pay || q.pay;
            localStorage.setItem('payAction', true);
        }
        const cannotMealListParam = option.cannotMealList || q.cannotMealList;
        if (cannotMealListParam) {
            let cannotMealList = decodeURIComponent(atob(cannotMealListParam).replace(/%25/g, '%'));
            cannotMealList = JSON.parse(cannotMealList);
            this.setCartToStorage(cannotMealList);
            //清除预约时间
            this.setAppointmentTime('');
        }
        this.initData();
    },
    methods: {
        divideNums,
        numberFilter,
        percentageFilter(decimal) {
            return parseFloat((decimal * 100).toFixed(3)) + '%';
        },
        getOrderTypeImage(type) {
            const key = `/src/assets/images/order/orderType${type}.svg`
            return orderTypeImages[key] || ''
        },
        // 退出页面
        setCartToStorage(...args) { return useMainStore().setCartToStorage(...args) },
        setPayOrderInfo(...args) { return useMainStore().setPayOrderInfo(...args) },
        setAppointmentTime(...args) { return useMerchaStore().setAppointmentTime(...args) },
        intlDateTimeFormat,
        back() {
            // 回到购物车或回到上一页
            if (this.pay) {
                gtag('set', { page_location: '/product/pos/order/index' });
                gtag('set', { page_path: '/product/pos/orderDetail/result' });
                // 手动发送 page_view 事件
                gtag('event', 'page_view');
                localStorage.setItem('payAction', false);
                this.$router.push({
                    path: '/pos/order/index',
                    query: {
                        channelOrderingId: this.orderDetail.orderType
                    }
                });
            } else {
                // this.historyBack()
                this.$router.back();
            }
        },
        // 初始化数据
        async initData() {
            this.orderId ? this.getOrderDetail() : this.getOrderSnInfo();
        },
        /** 根据orderid获取订单详情 */
        async getOrderDetail() {
            showLoadingToast({ message: this.$t('loading'), forbidClick: true, duration: 0 });
            try {
                const param = {
                    merchantId: this.merchantDetail.merchantId,
                    orderId: this.orderId
                };
                const res = await get_order_detail(param);
                if (res.data?.orderStatus === 9) {
                    order_cancel_reason_detail(res.data.orderId).then(({ data }) => {
                        this.cancelDetail = data;
                    });
                }
                let format = this.isThisYear(res.data.estimatesTime) ? 'MM-DD hh:mm A' : 'YYYY-MM-DD hh:mm A';
                const time = this.checkTodayOrNextday(res.data.estimatesTime, format, res);
                this.orderDetail = res.data;
                this.orderDetail.formatTime = time;
                const feeList = res.data.serviceFeeOrderVOList || [];
                this.orderDetail.taxServiceFeeList = feeList.filter((fee) => Boolean(fee.isTax));
                this.orderDetail.noTaxServiceFeeList = feeList.filter((fee) => Boolean(!fee.isTax));
            } catch (e) {
                //TODO handle the exception
                console.log('获取订单详情失败');
            }
            closeToast();
        },
        //格式化时间
        checkTodayOrNextday(date, format, res) {
            const zone = res?.data?.timeZoneName;
            let futureDate = zone ? zoneDate({ timestamp: date, zone }) : zoneDate({ timestamp: date });
            if (futureDate.isToday()) {
                return futureDate.format(format) + ` (${this.$t('today')})`;
            }
            if (futureDate.isTomorrow()) {
                return futureDate.format(format) + ` (${this.$t('tomorrow')})`;
            }
            return futureDate.format(format);
        },
        /** 根据tid获取订单详情 */
        async getOrderSnInfo() {
            showLoadingToast({ message: this.$t('loading'), forbidClick: true, duration: 0 });
            try {
                const params = {
                    orderSn: this.tid
                };
                const res = await get_order_sn_info(params);
                useMainStore().setMerchantInfo({
                    ...this.$store.state.merchantInfo,
                    merchantDetail: {
                        ...this.$store.state.merchantInfo?.merchantDetail,
                        timeZone: res.data.timeZone,
                        timeZoneName: res.data.timeZoneName
                    }
                });

                this.orderDetail = res.data;
                //判断vuex是否有mid，没有的话调用聚合接口
                if (!this.mId) {
                    useMainStore().setmId(res.data.mid);
                    useMerchaStore().setMId(res.data.mid);
                    useGlobalStore().getProductMsg(res.data.mid);
                }
                if (res.data.estimatesTime) {
                    let format = this.isThisYear(res.data.estimatesTime) ? 'MM-DD hh:mm A' : 'YYYY-MM-DD hh:mm A';
                    this.orderDetail.formatTime = this.checkTodayOrNextday(res.data.estimatesTime, format, res);
                }
            } catch (e) {
                //TODO handle the exception
                console.log('获取订单详情失败');
            }
            closeToast();
        },
        // 筛选出订单支付状态
        payStatusFilter(paystaus) {
            return payStatusFilter(paystaus);
        },
        // 筛选出订单类型
        orderTypeFilter(id) {
            if (!id) {
                return '';
            }
            const [item] = this.languageDiningList.filter((v) => v.id === id);
            return item?.name;
        },
        // 筛选出订单状态
        orderStatusFilter(orderStatus) {
            return orderStatusFilter(orderStatus);
        },
        // 筛选出支付类型
        payTypeFilter(paytype) {
            if ([1, 7, 12, 13].includes(paytype)) {
                return 'payInStore';
            } else if (paytype == 2) {
                return 'creditCardPayment';
            } else if (paytype == 6) {
                return 'applePay';
            } else {
                return 'payInStore';
            }
        },
        isThisYear(timestamp) {
            const now = new Date();
            const currentYear = now.getFullYear(); // 当前年份

            const date = new Date(timestamp);
            const yearOfTimestamp = date.getFullYear(); // 时间戳对应的年份

            return currentYear === yearOfTimestamp; // 判断是否是今年
        },
        phoneFormat
    }
};
window.addEventListener('beforeunload', function () {
    if (localStorage.getItem('payAction')) {
        gtag('set', { page_location: '/product/pos/order/index' });
        gtag('set', { page_path: '/product/pos/orderDetail/result' });
        gtag('event', 'page_view');
    }
    localStorage.setItem('payAction', false);
});
</script>

<style lang="scss" scoped>
.detail {
    width: 100%;
    min-height: 100vh;
    padding-bottom: 55px;
    background-color: #f5f5f5;

    .gril {
        margin-top: 12px;
        padding: 0 16px;
        border-radius: 8px;
        background-color: #ffffff;
    }

    .content {
        margin-top: 12px;
        padding: 0 16px;
        box-sizing: border-box;
        &--headerType {
            display: flex;

            background-color: #ffffff;
            border-radius: 8px 8px 0 0;
            justify-content: space-between;
            padding: 16px 16px 0 16px;
            align-items: center;
            font-size: 16px;
            &--type {
                display: flex;
                justify-content: space-between;
                align-items: center;
                .img {
                    width: 34px;
                    height: 34px;
                }
                .title {
                    margin-left: 9px;
                }
            }
        }
        &--headerWrp {
            width: inherit;
            background-color: #ffffff;
            padding: 0 16px 16px 16px;
            box-sizing: border-box;
            border-radius: 0 0 8px 8px;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            &-title {
                margin-bottom: 8px;
                font-weight: 500;
                font-size: 30px;
                line-height: 42px;
                color: #000000;
            }

            &-remark {
                text-align: center;
                .text {
                    font-weight: 500;
                    font-size: 16px;
                    line-height: 19.5px;
                    color: #666666;
                }

                .price {
                    font-weight: bold;
                    font-size: 16px;
                    line-height: 18px;
                    color: #ff3a3a;
                }
            }
        }

        &--ulWrp {
            width: 100%;
            border-radius: 8px;
            margin-top: 12px;
            overflow: hidden;
            box-sizing: border-box;
            .title {
                font-size: 18px;
                line-height: 22px;
                font-weight: 500;
                padding: 15px 0 10px;
            }
        }
    }

    .gril {
        &.remark,
        &.price,
        &.contact,
        &.order {
            padding: 10px 16px;
        }
    }

    .remark {
        font-size: 14px;
        line-height: 19.5px;
        &--title {
            color: #666666;
        }
        &--content {
            color: #000000;
            margin-top: 10px;
        }
    }

    .price {
        .subtotal {
            font-weight: 800;
            color: #333;
        }

        .money {
            font-size: 20px;
            font-weight: 800;
            color: #ff3a3a;
        }
    }
}

.flex {
    display: flex;
    align-items: center;
}
.mt-20 {
    margin-top: 10px;
}

.liner {
    width: 100%;
}
</style>
