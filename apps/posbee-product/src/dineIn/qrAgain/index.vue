<template>
    <div class="qrAgain" v-if="orderDetail.orderInfoVOList && orderDetail.orderInfoVOList.length > 0">
        <div class="headWrp">{{ $t('youCheck') }}</div>
        <div class="title">
            <div class="time">
                <span class="orderNo" v-if="orderDetail.orderNo">#{{ orderDetail.orderNo }}</span>
                <span class="tableNum">{{ tableMsg.name }}</span>
            </div>
        </div>
        <div class="confirm">
            <div class="gril content--ulWrp" v-for="(target, index) in orderDetail.orderInfoVOList" :key="index">
                <div class="order-time-box">
                    <div class="order-time-box-title">
                        <img class="icon" src="@/assets/images/common/guest.svg" alt="" />
                        <span class="order-time">{{ $t('newGuest') }}</span>
                        <span class="order-time">({{ formatPhone(target.mobile) }})</span>
                    </div>
                    <div class="order-time-box-content">
                        <img class="icon" src="@/assets/images/common/time_grey.svg" alt="" />
                        <span class="order-time">{{ intlDateTimeFormat({ timestamp: target.createTime, format: 'MMM D, YYYY HH:mm A' }) }}</span>
                    </div>
                </div>
                <Item v-for="(item, idx) in target.orderMealInfoVOList" :key="idx" :meal="item"></Item>
            </div>
            <div v-if="orderDetail.offlineOrderDetail && orderDetail.offlineOrderDetail.itemInfos.length > 0" class="gril content--ulWrp">
                <div class="order-time-box">
                    <div class="order-time-box-title">
                        <img class="icon" src="@/assets/images/common/station.svg" alt="" />
                        <span class="order-time">{{ $t('server') }}</span>
                    </div>
                    <div class="order-time-box-content">
                        <img class="icon" src="@/assets/images/common/time_grey.svg" alt="" />
                        <span class="order-time">{{ intlDateTimeFormat({ timestamp: orderDetail.offlineOrderDetail.orderInfo.terminalCreatedAt, format: 'MMM D, YYYY HH:mm A' }) }}</span>
                    </div>
                </div>
                <StationItem v-for="(target, idx) in orderDetail.offlineOrderDetail.itemInfos" :key="idx" :meal="target"></StationItem>
            </div>
            <div class="gril">
                <cell :title="$t('subTotal')">
                    <template #text>$ {{ numberFilter(orderDetail.subTotal, '00') }}</template>
                </cell>
                <div v-for="item in orderDetail.taxAmount" :key="item.taxId">
                    <cell :title="setTaxName(item)">
                        <template #text>$ {{ yuanPrice(item.taxFee, 2) }}</template>
                    </cell>
                </div>
                <cell :title="$t('total')" :isblod="true">
                    <template #text>$ {{ yuanPrice(orderDetail.totalAmount, 2) }}</template>
                </cell>
            </div>
        </div>
        <ShopFooter bottom="62" :totalPrice="orderDetail.subTotal" @submit="toPayFun"></ShopFooter>
    </div>
</template>

<script>
import cell from './components/cell.vue';
import ShopFooter from './components/Footer.vue';
import { useMainStore } from '@/store';
import { useGlobalStore } from '@/store/global';
import { useMerchaStore } from '@/store/mercha';
import Item from '../orderDetail/components/Item.vue';
import StationItem from './components/stationItem.vue';
import { intlDateTimeFormat } from '@/utils/time.js';
import { getQrStatus, getDeviceOrder, getTableMsg } from '@/api/modules/order';
import { showLoadingToast, closeToast } from 'vant';
import { numberFilter } from '@/utils/filter.js';

export default {
    components: { cell, ShopFooter, Item, StationItem },
    data() {
        return { orderDetail: {}, tableState: false, options: null, tableId: null, tableMsg: null };
    },
    computed: {
        isLogin() { return useMainStore().isLogin; },
        merchantInfo() { return useMainStore().merchantInfo; },
        seatId() { return useGlobalStore().seatId; }
    },
    async mounted() {
        this.options = this.$route.query;
        if (this.options.tableId) {
            useGlobalStore().setSeatId(atob(this.options.tableId));
        }
        await this.getTable(this.options.tableId ? atob(this.options.tableId) : this.seatId);
        const loginInfo = JSON.parse(localStorage.getItem('loginInfo') || 'null');
        if (!(loginInfo && loginInfo.time && new Date().getTime() - loginInfo.time < 1000 * 60 * 60 * 3)) {
            localStorage.removeItem('loginInfo');
        }
        if (this.tableMsg) { this.getQrStatus(); }
    },
    methods: {
        intlDateTimeFormat,
        numberFilter(value, fmt) {
            if (typeof numberFilter === 'function') return numberFilter(value, fmt);
            return value;
        },
        async getQrStatus() {
            const res = await getQrStatus({ tableId: this.tableId || this.seatId });
            this.tableState = res.data;
            if (this.tableState) { this.getDeviceOrders(); }
            else { this.$router.push('/dineIn/qrRetry/index'); }
        },
        async getDeviceOrders() {
            showLoadingToast({ message: this.$t('loading'), forbidClick: true, duration: 0 });
            const res = await getDeviceOrder({ tableId: this.tableId || this.seatId, merchantId: this.merchantInfo.id, deviceId: '' });
            closeToast();
            if (res.data.orderInfoVOList && res.data.orderInfoVOList.length > 0) { this.orderDetail = res.data; }
            else { this.$router.push({ path: '/dineIn/qrOrder/index', query: this.options }); }
        },
        toPayFun() {
            this.goUrl({ id: 14, title: this.$t('dineIn'), url: '/dineIn/order/index', query: { channelOrderingId: 14 } });
        },
        goUrl(item) {
            useMerchaStore().setOrderMode(item.id);
            this.$router.push({ path: item.url, query: item.query });
        },
        async getTable(id) {
            this.tableId = id;
            const { data } = await getTableMsg({ id });
            this.tableMsg = data;
            useGlobalStore().setSeatNum(data?.name);
            if (!data) { this.$router.push({ path: '/dineIn/qrOrder/index', query: this.options }); }
        },
        setTaxName(item) {
            if (item.displayName) return item.displayName + '(' + item.rate * 100 + '%)';
            else return this.$t(item.nameKey) + '(' + item.rate * 100 + '%)';
        },
        formatPhone(phone) {
            if (typeof phone === 'string' && phone.length >= 4) return phone.slice(-4);
            return '';
        }
    }
};
</script>

<style lang="scss" scoped>
.qrAgain {
    width: 100%; min-height: 100vh; padding-bottom: 55px; background-color: #f5f5f5;
    .headWrp { position: sticky; top: 0; height: 41px; width: 100%; display: flex; align-items: center; justify-content: center; font-size: 18px; font-weight: 500; color: #333333; background-color: #ffffff; }
    .title {
        padding: 20px 0 10px 0; display: flex; justify-content: center; font-size: 24px; font-weight: 500;
        .time { color: #000000; font-size: 24px; font-weight: 500; padding: 0 75px; display: flex; align-items: center; justify-content: center;
            .orderNo { margin-right: 15px; }
            .tableNum { color: #7469f4; font-size: 24px; }
        }
    }
    .gril { margin-top: 12px; padding: 13px 10px 18px; border-radius: 15px; background-color: #ffffff; width: 100%; box-sizing: border-box; }
    .confirm { background-color: #f5f5f5; padding-bottom: 119px; margin: 0 10px; box-sizing: border-box; }
}
.order-time-box {
    display: flex; align-items: center; padding: 9px 0 5px 0; justify-content: space-between;
    .order-time-box-title { display: flex; align-items: center; .icon { margin-right: 10px; width: 24px; height: 24px; } }
    .order-time-box-content { display: flex; align-items: center;
        .order-time { line-height: 12px; font-size: 12px; color: #666666; }
        .icon { margin-right: 10px; width: 18px; height: 18px; }
    }
}
</style>
