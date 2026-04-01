<template>
    <div class="detail">
        <NavBar :title="$t('orderDetail')" @goBack="goBack" :isGoBack="false"></NavBar>
        <div class="content">
            <div class="successAction">
                <img class="img" src="@/assets/images/common/success.png" />
                <span class="orderSuccess">{{ $t('orderSuccess') }}</span>
                <div class="orderValue">
                    <span class="text">{{ $t('amountDue') }}：</span>
                    <span class="price">${{ numberFilter(orderDetail.subTotal, '00') }}</span>
                </div>
                <span class="orderValue">{{ $t('payToast') }}</span>
            </div>
            <div class="content--headerType">
                <div class="content--headerType--type" v-if="orderDetail.orderType">
                    <img class="img" :src="getOrderTypeIcon(orderDetail.orderType)" alt="" />
                    <div class="title">{{ orderTypeFilter(orderDetail.orderType) }}</div>
                </div>
                <div :style="{ color: statusColor }">{{ orderStatusFilter(orderDetail.orderStatus) }}</div>
            </div>
            <div class="content--headerWrp">
                <div class="content--headerWrp-title" v-if="false">{{ orderDetail.ticketNum }}</div>
                <div class="content--headerWrp-remark" v-if="false">
                    <div class="text" v-if="orderDetail.orderStatus != 1">{{ orderMoney }}</div>
                    <template v-if="showPayMoney">
                        <span class="text">{{ orderDetail.payStatus === 1 ? $t('amountDue') : $t('amountPaid') }}：</span>
                        <span class="price">${{ numberFilter(orderDetail.subTotal, '00') }}</span>
                    </template>
                    <div class="text mt-20" v-if="orderDetail.orderStatus === 9 && cancelDetail">
                        {{ $t('cancellationTime') }}: {{ intlDateTimeFormat({ timestamp: cancelDetail.createTime, format: 'MM/DD/YYYY hh:mm A' }) }}
                    </div>
                </div>
            </div>
            <div class="gril contact">
                <cell :title="$t('tableId')" :text="orderDetail.tableName"></cell>
                <cell :title="$t('contactInfo')" v-if="orderDetail.username || orderDetail.mobile">
                    <template #text>
                        <span>{{ orderDetail.username }}</span>
                        <span v-if="orderDetail.username && orderDetail.mobile">/</span>
                        <span v-if="orderDetail.mobile">+1{{ phoneFormat(orderDetail.mobile) }}</span>
                    </template>
                </cell>
            </div>
            <div class="gril content--ulWrp">
                <div class="title">{{ $t('orderSummary') }}</div>
                <Item v-for="(item, index) in orderDetail.orderMealInfoVOList" :key="index" :meal="item"></Item>
            </div>
            <div class="gril price">
                <cell :title="$t('subTotal')">
                    <template #text>$ {{ numberFilter(orderDetail.mealAmount + orderDetail.modifierAmount, '00') }}</template>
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
                        <template #text>$ {{ numberFilter(item.taxFee, '00') }}</template>
                    </cell>
                </template>
                <cell :title="$t('convFee')" v-if="orderDetail.convFee">
                    <template #text>$ {{ numberFilter(orderDetail.convFee, '00') }}</template>
                </cell>
                <cell v-if="orderDetail.transactionFee">
                    <template #title>
                        <div class="flex">{{ $t(orderDetail.transactionFeeName) }}</div>
                    </template>
                    <template #text>$ {{ numberFilter(orderDetail.transactionFee, '00') }}</template>
                </cell>
                <Liner class="liner" />
                <cell>
                    <template #title><div class="subtotal">{{ $t('total') }}</div></template>
                    <template #text><div class="money">$ {{ numberFilter(orderDetail.subTotal) }}</div></template>
                </cell>
            </div>
            <div class="gril order">
                <cell :title="$t('orderTime')" :text="intlDateTimeFormat({ timestamp: orderDetail.createTime, format: 'MM/DD/YYYY hh:mm A' })"></cell>
            </div>
            <div class="gril remark" v-if="orderDetail.note">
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
import { showLoadingToast, closeToast } from 'vant';
import { orderStatusFilter, payStatusFilter, numberFilter } from '@/utils/filter.js';
import { useMainStore } from '@/store';
import { useLanguageStore } from '@/store/language';
import { useGlobalStore } from '@/store/global';
import { useMerchaStore } from '@/store/mercha';
import dayjs from 'dayjs';
import Liner from '@/components/Liner/Liner.vue';
import NavBar from '@/components/NavBar/NavBar.vue';
import { intlDateTimeFormat } from '@/utils/time.js';
import { phoneFormat } from '@/utils/index.js';

export default {
    components: { Item, cell, Liner, NavBar },
    data() {
        return {
            orderId: 0, tid: 0,
            orderDetail: { note: '', tip: 0, taxFee: 0, convFee: 0, deliveryFee: 0, subTotal: 0, discountAmount: 0, orderSn: '', orderStatus: 0, orderType: 0, payStatus: 1, payType: 1, mobile: '', username: '' },
            pay: false, cancelDetail: null
        };
    },
    computed: {
        isLogin() { return useMainStore().isLogin; },
        merchantInfo() { return useMainStore().merchantInfo; },
        languageDiningList() { return useLanguageStore().languageDiningList; },
        seatId() { return useGlobalStore().seatId; },
        seatNum() { return useGlobalStore().seatNum; },
        mId() { return useMerchaStore().mId; },
        merchantDetail() { return useMainStore().merchantDetail; },
        showPayMoney() {
            if (this.orderDetail.payStatus == 1 && this.orderDetail.orderStatus == 6) return true;
            if ([6, 7, 8, 9, 10].includes(this.orderDetail.orderStatus)) return false;
            if (this.orderDetail.payStatus == 1 && this.orderDetail.orderStatus == 1) return false;
            return true;
        },
        orderMoney() {
            let str = '';
            if (this.orderDetail.orderStatus === 1) str = this.$t('waitingForAccept');
            if ([2, 3, 4, 5].includes(this.orderDetail.orderStatus)) {
                str = this.orderDetail.orderType !== 2 ? this.$t('inStorePaymentMessage') : this.$i18n.t('onlinePaymentMessage');
                if (this.orderDetail.payStatus !== 1) str = '';
            }
            if (this.orderDetail.orderStatus === 7) str = this.$t('orderClosedMessage');
            if ([6, 8].includes(this.orderDetail.orderStatus)) str = this.orderDetail.payStatus === 1 ? this.$t('inStorePaymentMessage') : this.$t('orderCompletedMessage');
            if (this.orderDetail.orderStatus === 9) str = this.$t('orderCancelledSuccessfully');
            if (this.orderDetail.orderStatus === 10) str = this.$t('orderawait');
            return str;
        },
        statusColor() {
            let s = this.orderDetail?.orderStatus;
            if ([1, 2, 3, 4, 5, 10].includes(s)) return '#61C893';
            if (s == 7) return '#FF7B2F';
            return '#333333';
        }
    },
    mounted() {
        const query = this.$route.query;
        this.orderId = query?.orderId;
        this.tid = query?.tid;
        if (query?.pay) this.pay = query.pay;
        this.initData();
    },
    methods: {
        intlDateTimeFormat, phoneFormat,
        numberFilter(val, fmt) { return typeof numberFilter === 'function' ? numberFilter(val, fmt) : val; },
        percentageFilter(decimal) { return parseFloat((decimal * 100).toFixed(3)) + '%'; },
        getOrderTypeIcon(type) {
            const icons = { 2: '/src/assets/images/order/orderType2.svg', 3: '/src/assets/images/order/orderType3.svg', 4: '/src/assets/images/order/orderType4.svg', 14: '/src/assets/images/order/orderType14.svg' };
            return icons[type] || '';
        },
        async initData() { this.orderId ? this.getOrderDetail() : this.getOrderSnInfo(); },
        async getOrderDetail() {
            showLoadingToast({ message: this.$t('loading'), forbidClick: true, duration: 0 });
            try {
                const param = { merchantId: this.merchantDetail.merchantId, orderId: this.orderId };
                const res = await get_order_detail(param);
                if (res.data?.orderStatus === 9) { order_cancel_reason_detail(res.data.orderId).then(({ data }) => { this.cancelDetail = data; }); }
                this.orderDetail = res.data;
            } catch (e) { 
                console.log('error');
            }
            closeToast();
        },
        checkTodayOrNextday(date, format) {
            let futureDate = dayjs(date);
            if (futureDate.isToday()) return futureDate.format(format) + ` (${this.$t('today')})`;
            if (futureDate.isTomorrow()) return futureDate.format(format) + ` (${this.$t('tomorrow')})`;
            return futureDate.format(format);
        },
        async getOrderSnInfo() {
            showLoadingToast({ message: this.$t('loading'), forbidClick: true, duration: 0 });
            try {
                const params = { orderSn: this.tid };
                const res = await get_order_sn_info(params);
                const mainStore = useMainStore();
                mainStore.setMerchantInfo({ ...mainStore.merchantInfo, merchantDetail: { ...mainStore.merchantInfo?.merchantDetail, timeZone: res.data.timeZone } });
                this.orderDetail = res.data;
            } catch (e) { 
                console.log('error');

             }
            closeToast();
        },
        orderTypeFilter(id) {
            if (!id) return '';
            const [item] = this.languageDiningList.filter((v) => v.id === id);
            return item?.name;
        },
        orderStatusFilter(s) { return orderStatusFilter(s); },
        goBack() {
            this.$router.replace({ path: '/pos/qrOrder/index', query: { toScale: true, tableId: btoa(this.seatId), tableName: this.seatNum } });
        }
    }
};
</script>

<style lang="scss" scoped>
.detail {
    width: 100%; min-height: 100vh; padding-bottom: 55px; background-color: #f5f5f5;
    .gril { margin-top: 12px; padding: 0 16px; border-radius: 8px; background-color: #ffffff; }
    .content {
        margin-top: 12px; padding: 0 16px; box-sizing: border-box;
        .successAction {
            display: flex; justify-content: center; flex-direction: column; align-items: center;
            font-size: 16px; font-weight: 500; color: #333333;
            .img { width: 90px; height: 90px; }
            .orderValue { font-size: 14px; margin-top: 5px; color: #666666; line-height: 20px; .price { color: #f55a56; } }
        }
        &--headerType {
            display: flex; background-color: #ffffff; border-radius: 8px 8px 0 0; justify-content: space-between;
            padding: 16px 16px 0 16px; align-items: center; margin-top: 25px;
            &--type { display: flex; align-items: center; .img { width: 30px; height: 30px; } .title { margin-left: 9px; } }
        }
        &--headerWrp {
            width: inherit; background-color: #ffffff; padding: 0 16px 16px 16px; box-sizing: border-box;
            border-radius: 0 0 8px 8px; display: flex; flex-direction: column; align-items: center; justify-content: center;
            &-title { margin-bottom: 8px; font-weight: 500; font-size: 30px; line-height: 42px; color: #000000; }
            &-remark { text-align: center; .text { font-size: 14px; line-height: 20px; color: #666666; } .price { font-weight: bold; font-size: 13px; color: #ff3a3a; } }
        }
        &--ulWrp { width: 100%; border-radius: 8px; margin-top: 12px; overflow: hidden; box-sizing: border-box;
            .title { font-size: 16px; line-height: 22px; font-weight: 500; padding: 15px 0 10px; }
        }
    }
    .gril { &.remark, &.price, &.contact, &.order { padding: 10px 16px; } }
    .remark { font-size: 14px; line-height: 20px; &--title { color: #666666; } &--content { color: #000000; margin-top: 10px; } }
    .price { .subtotal { font-weight: 800; color: #333; } .money { font-size: 18px; font-weight: 800; color: #ff3a3a; } }
}
.flex { display: flex; align-items: center; }
.mt-20 { margin-top: 10px; }
.liner { width: 100%; }
</style>
