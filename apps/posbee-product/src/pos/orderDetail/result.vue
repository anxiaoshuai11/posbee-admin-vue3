<template>
    <div class="detail">
        <NavBar :title="hineText" :isGoBack="false" @goBack="back"></NavBar>
        <div class="content">
            <div class="content--headerWrp">
                <div class="content--headerWrp-title" v-if="isMealNum">{{ numberFilter(numberFilter(orderDetail.ticketNum)) }}</div>
                <div class="content--headerWrp-title" v-if="orderDetail.orderStatus === 9">
                    {{ orderStatusFilter(orderDetail.orderStatus) }}
                </div>
                <div class="content--headerWrp-remark">
                    <div class="text">{{ orderMoney }}</div>
                    <template v-if="showPayMoney">
                        <span class="text">{{ orderDetail.payStatus === 1 ? $t('amountDue') : $t('amountPaid') }}：</span>
                        <span class="price">${{ numberFilter(orderDetail.subTotal, "00") }}</span>
                    </template>
                    <div class="text mt-20" v-if="orderDetail.orderStatus === 9 && cancelDetail">
                        {{ numberFilter($t('cancellationTime')) }}: {{ intlDateTimeFormat({ timestamp: cancelDetail.createTime, format: 'MM/DD/YYYY hh:mm A' }) }}
                    </div>
                </div>
            </div>
            <div class="content--ulWrp">
                <Item v-for="(item, index) in orderDetail.orderMealInfoVOList" :key="index" :meal="item"></Item>
            </div>
            <div class="gril remark">
                <cell :title="$t('remarks')" :text="orderDetail.note ? orderDetail.note : $t('noRemarks')"></cell>
            </div>
            <div class="gril price">
                <cell :title="$t('subTotal')">
                    <template #text>
                        $
                        {{ numberFilter(orderDetail.mealAmount + orderDetail.modifierAmount, "00") }}
                    </template>
                </cell>
                <cell :title="$t('redeemPoints')" v-if="orderDetail.discountAmount">
                    <template #text>-$ {{ yuanPrice(orderDetail.discountAmount, 2) }}</template>
                </cell>
                <cell :title="$t('couponText')" v-if="orderDetail.couponDiscountPrice">
                    <template #text>-$ {{ yuanPrice(orderDetail.couponDiscountPrice, 2) }}</template>
                </cell>
                <template v-for="item in orderDetail.taxFeeVOList" :key="item.taxId">
                    <cell v-if="item.taxFee">
                        <template #title>{{ item.displayName ? item.displayName : item.isDiy ? item.taxName : $t(item.nameKey) }}({{ percentageFilter(item.rate) }})</template>
                        <template #text>$ {{ numberFilter(item.taxFee, "00") }}</template>
                    </cell>
                </template>
                <cell v-if="orderDetail.boxFee">
                    <template #title>
                        {{ $t('packagingFee') }}
                        <span v-if="orderDetail.packFeePercent">({{ orderDetail.packFeePercent }}%)</span>
                    </template>
                    <template #text>$ {{ numberFilter(orderDetail.boxFee, "00") }}</template>
                </cell>
                <cell :title="$t('deliveryFee')" v-if="orderDetail.orderType === 2">
                    <template #text>$ {{ numberFilter(orderDetail.deliveryFee, "00") }}</template>
                </cell>
                <cell v-if="orderDetail.tip || orderDetail.tip == 0">
                    <template #title>
                        {{ $t('tip') }}
                        <span v-if="orderDetail.tipPercent || (orderDetail.tip == 0 && orderDetail.tipPercent == 0)">({{ orderDetail.tipPercent }}%)</span>
                    </template>
                    <template #text>$ {{ numberFilter(orderDetail.tip, "00") }}</template>
                </cell>
                <cell :title="$t('convFee')" v-if="orderDetail.convFee">
                    <template #text>$ {{ numberFilter(orderDetail.convFee, "00") }}</template>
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
                    <template #text>$ {{ numberFilter(orderDetail.transactionFee, "00") }}</template>
                </cell>
                <cell>
                    <template #title>
                        <div class="subtotal">{{ $t('total') }}</div>
                    </template>
                    <template #text>
                        <div class="money">$ {{ numberFilter(orderDetail.subTotal) }}</div>
                    </template>
                </cell>
            </div>
            <div class="gril contact" v-if="orderDetail.orderType !== 2">
                <cell :title="$t('contactInformation')" :text="orderDetail.username + ' +1' + orderDetail.mobile"></cell>
                <cell :title="$t('estimatedPickupTime')" :text="intlDateTimeFormat({ timestamp: orderDetail.estimatesTime, format: 'MM/DD/YYYY hh:mm A' })"></cell>
            </div>
            <div class="gril contact" v-if="orderDetail.orderType === 2">
                <cell :title="$t('deliveryInfo')">
                    <template #text>
                        <div>{{ orderDetail.address }}</div>
                        <div>{{ orderDetail.username }} +1{{ orderDetail.mobile }}</div>
                    </template>
                </cell>
                <cell :title="$t('estimatedDelivery')" :text="intlDateTimeFormat({ timestamp: orderDetail.estimatesTime, format: 'MM/DD/YYYY hh:mm A' })"></cell>
            </div>
            <div class="gril order">
                <cell :title="$t('orderNumber')" :text="orderDetail.orderSn"></cell>
                <cell :title="$t('orderStatus')" :text="orderStatusFilter(orderDetail.orderStatus)"></cell>
                <cell :title="$t('diningMethod')" :text="orderTypeFilter(orderDetail.orderType)"></cell>
                <cell :title="$t('paymentStatus')" :text="$t(payStatusFilter(orderDetail.payStatus))"></cell>
                <cell :title="$t('paymentMethod')" v-if="orderDetail.payStatus !== 1" :text="$t(payTypeFilter(orderDetail.payType))"></cell>
                <cell :title="$t('orderTime')" :text="intlDateTimeFormat({ timestamp: orderDetail.createTime, format: 'MM/DD/YYYY hh:mm A' })"></cell>
            </div>
        </div>
    </div>
</template>

<script>
import Item from './components/Item.vue';
import cell from './components/cell.vue';
import { get_order_detail, get_order_sn_info, order_cancel_reason_detail } from '@/api/modules/order.js';
import { showLoadingToast, closeToast } from 'vant';
// 导入过滤器函数
import { orderStatusFilter, payStatusFilter, payTypeFilter, numberFilter } from '@/utils/filter.js';
import { intlDateTimeFormat } from '@/utils/time.js';
import { useMainStore } from '@/store'
import { useMerchaStore } from '@/store/mercha'
import { useLanguageStore } from '@/store/language'
export default {
    components: {
        Item,
        cell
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
                orderType: 1, // 订单类型 2 自营外卖 3 门店自提 4 车道自提
                payStatus: 1, // 支付状态 1 未支付 2 已支付 3 退款中 4 部分退款 5 全部退款
                payType: 1, // 支付方式 1 到店付 2 信用卡支付
                mobile: '', // 联系电话
                username: '' // 用户姓名,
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
                        ? '商家已接单，本单需要到店支付' // 未支付
                        : this.$t('orderCompletedMessage'); // 已支付
            }
            // 订单状态为 已取消
            if (this.orderDetail.orderStatus === 9) {
                str = this.$t('orderCancelledSuccessfully');
            }
            // 订单状态为 处理中
            if (this.orderDetail.orderStatus === 10) {
                str = '订单处理中，请耐心等待';
            }
            return str;
        }
    },
    mounted() {
        const param = this.$route.query;
        const option = param.query;
        this.orderId = option?.orderId;
        this.tid = option?.tid;
        if (option.cannotMealList) {
            let cannotMealList = decodeURIComponent(atob(option.cannotMealList).replace(/%25/g, '%'));
            cannotMealList = JSON.parse(cannotMealList);
        }

        // 如果是支付页面进入，就有pay属性，pay变量用于判断回到上一页是否需要变成回到购物车
        if (option.pay) {
            gtag('set', { page_location: '/product/pos/orderDetail/result' });
            gtag('set', { page_path: '/product/pos/payment/index' });
            // 手动发送 page_view 事件
            gtag('event', 'page_view');
            this.pay = option.pay;
            //seopay
            //调用vuex中的方法将这次购买的餐品清除
            this.setCartToStorage(cannotMealList);
            //清除预约时间
            this.setAppointmentTime('');
        }
        this.initData();
    },
    methods: {
        numberFilter,
        percentageFilter(decimal) {
            return parseFloat((decimal * 100).toFixed(3)) + '%';
        },
        setCartToStorage(...args) { return useMainStore().setCartToStorage(...args) },
        setPayOrderInfo(...args) { return useMainStore().setPayOrderInfo(...args) },
        setAppointmentTime(...args) { return useMerchaStore().setAppointmentTime(...args) },
        getPaymentSettingChannel(...args) { return useMerchaStore().getPaymentSettingChannel(...args) },
        intlDateTimeFormat,
        // 退出页面
        back() {
            // 回到购物车或回到上一页
            if (this.pay) {
                this.$router.push('/pos/myOrder/index');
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
                this.orderDetail = res.data;
            } catch (e) {
                //TODO handle the exception
                console.log('获取订单详情失败');
            }
            closeToast();
        },
        /** 根据tid获取订单详情 */
        async getOrderSnInfo() {
            showLoadingToast({ message: this.$t('loading'), forbidClick: true, duration: 0 });
            try {
                const params = {
                    orderSn: this.tid
                };
                const res = await get_order_sn_info(params);
                this.orderDetail = res.data;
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
            return payTypeFilter(paytype);
        }
    }
};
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

        &--headerWrp {
            width: inherit;
            background-color: #ffffff;
            padding: 16px;
            box-sizing: border-box;
            border-radius: 8px;

            &-title {
                margin-bottom: 8px;
                font-weight: bold;
                font-size: 20px;
                line-height: 24px;
            }

            &-remark {
                .text {
                    font-weight: 400;
                    font-size: 13px;
                    line-height: 18px;
                    color: #333333;
                }

                .price {
                    font-weight: bold;
                    font-size: 13px;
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
    }

    .price {
        .subtotal {
            font-weight: 800;
            color: #333;
        }

        .money {
            font-size: 18px;
            font-weight: 800;
            color: #ff3a3a;
        }
    }

    .contact {
    }

    .order {
    }
}

.flex {
    display: flex;
    align-items: center;
}
.mt-20 {
    margin-top: 10px;
}
</style>
