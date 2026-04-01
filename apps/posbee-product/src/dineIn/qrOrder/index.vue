<template>
    <div class="qrOrder">
        <div style="width: 100%" v-if="showToast">
            <div class="headers">
                <div class="merchantName">
                    <span>{{ merchantDetail && merchantDetail.merchantName }}</span>
                </div>
                <img class="tip" src="../../assets/images/common/qrorder_tip.png" />
                <span class="tipText">{{ toast }}</span>
                <span class="tipText">{{ $t('contectStore') }}</span>
            </div>
        </div>
        <div style="width: 100%" v-else>
            <div class="headers">
                <div class="logo-box" v-if="isOnlineOrderTimeEnable">
                    <img class="logo" :src="merchantDetail.logo" alt="Logo" />
                </div>
                <div class="merchantName">
                    <span>{{ merchantDetail && merchantDetail.merchantName }}</span>
                </div>
                <img v-if="!isOnlineOrderTimeEnable" class="closeImg" src="../../assets/images/common/shop_close.png" />
                <span v-if="!isOnlineOrderTimeEnable" class="warnText">{{ $t('closeToast1') }}</span>
                <span v-if="!isOnlineOrderTimeEnable" class="warnText">{{ $t('closeToast2') }}</span>
            </div>
            <div class="contents" v-if="isOnlineOrderTimeEnable">
                <div class="seat" v-if="type == 1">
                    <div class="seatNum">{{ tableMsg && tableMsg.name }}</div>
                    <div class="note">{{ $t('qrOtherNote') }}</div>
                </div>
                <div class="seat" v-else>
                    <div class="ipt">{{ defaultResult > 0 ? defaultResult : $t('qrOtherNote') }}</div>
                </div>
                <div class="keyboard" v-if="type == 1">
                    <div class="item" v-for="item in keyboardList" :key="item.key" :class="{ activeItem: selectItem == item.key }" @click="select(item)">{{ item.name }}</div>
                    <div class="otherItem" @click="type = 2">{{ $t('more') }}</div>
                </div>
                <div class="keyboard" v-else>
                    <template v-for="item in keyboardList" :key="item.key">
                        <div class="item" v-if="item.key != 10" :class="{ activeItem: selectItem == item.key }" @click="select(item)">{{ item.name }}</div>
                    </template>
                    <div class="otherItem mr-10" :class="{ activeItem: selectItem == 0 }" @click="select({ key: 0, name: 0 })">0</div>
                    <div class="item" @click="back" style="margin-right: 0 !important">
                        <img class="close" src="../../assets/images/common/keyboard_close.png" alt="Logo" />
                    </div>
                </div>
                <div class="footer" @click="confirms">{{ $t('confirm') }}</div>
            </div>
            <div class="noBussiness" v-else>
                <div class="close_header">{{ $t('bussinessHour') }}</div>
                <div class="close_content">
                    <div class="close_content--contentWrp" v-for="(day, index) in timeList" :key="index">
                        <div class="close_content--contentWrp-date">{{ getWeekday(day) }}</div>
                        <div class="close_content--contentWrp--time">
                            <span class="text" v-for="(item, idx) in day" :key="idx">
                                <template v-if="item.startTime">{{ timeFormat(item.startTime) }} - {{ timeFormat(item.endTime) }}</template>
                                <template v-else>{{ $t('notOperating') }}</template>
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import { useMainStore } from '@/store';
import { useGlobalStore } from '@/store/global';
import { useMerchaStore } from '@/store/mercha';
import { update_ding_style } from '@/api/modules/home.js';
import { weekdays } from '@/utils/enumeration.js';
import { intlDateTimeFormat } from '@/utils/time.js';
import { getQrList, getTableMsg } from '@/api/modules/order.js';

export default {
    data() {
        return {
            keyboardList: [], selectItem: null, type: 1, result: 0, backAction: false, show: false,
            tableInfo: false, toast: '', confirmToQr: false, option: null, tableMsg: ' ', isLoading: false
        };
    },
    computed: {
        merchantInfo() { return useMainStore().merchantInfo; },
        seatNum() { return useGlobalStore().seatNum; },
        seatId() { return useGlobalStore().seatId; },
        num() { return useGlobalStore().num; },
        firstToSeat() { return useGlobalStore().firstToSeat; },
        merchantDetail() { return useMainStore().merchantDetail; },
        diningStyleVO() { return useMainStore().diningStyleVO; },
        isOpeningHours() { return useMainStore().isOpeningHours; },
        appointmentTime() { return useMainStore().appointmentTime; },
        deliveryAddress() { return useMainStore().deliveryAddress; },
        getBusinessStatus() { return useMainStore().getBusinessStatus; },
        defaultResult() { return this.type == 1 ? this.selectItem : Number(this.result); },
        isOnlineOrderTimeEnable() { return this.merchantInfo ? this.merchantInfo.onlineOrderTimeEnable : true; },
        timeList() {
            if (this.merchantInfo && this.merchantInfo.businessTimeSettingVO) {
                return this.merchantInfo.businessTimeSettingVO.availableType == 1 ? this.getDayTime() : this.getWeekTime();
            }
            return [];
        },
        showToast() {
            if (!this.tableMsg && this.isLoading) { this.toast = this.$t('noTableTip'); return true; }
            else if (this.isLoading && this.merchantInfo && this.merchantInfo.diningStyleVO && !this.merchantInfo.diningStyleVO.dineinEnable) { this.toast = this.$t('qrswitchTip'); return true; }
            else { this.toast = ''; return false; }
        }
    },
    async mounted() {
        this.option = this.$route.query;
        if (this.option.tableId) { useGlobalStore().setSeatId(atob(this.option.tableId)); }
        await this.getTable(this.option.tableId ? atob(this.option.tableId) : this.seatId);
        this.confirmToQr = this.option?.confirmToQr;
        if (this.num) { this.type = 2; this.result = this.num.toString(); }
        for (let i = 1; i < 11; i++) { this.keyboardList.push({ key: i, name: `${i}` }); }
    },
    methods: {
        timeFormat(timestamp) { return intlDateTimeFormat({ timestamp, format: 'hh:mm A' }); },
        select(item) {
            this.selectItem = item.key;
            if (this.type == 1) { this.result = item.name; } else { this.result += item.name; }
        },
        back() {
            if (this.result.length > 1) { this.result = this.result.slice(0, -1); } else { this.result = 0; }
            this.selectItem = null;
        },
        confirms() {
            if (this.defaultResult > 0 && this.defaultResult < 1000) {
                useGlobalStore().setNum(this.defaultResult);
                if (this.confirmToQr) { this.$router.back(); }
                else { this.goUrl({ id: 14, url: '/dineIn/order/index', query: { channelOrderingId: 14 } }); }
            } else if (this.defaultResult > 999) {
                this.$toast(this.$t('maxNumToast', { xx: 999 }));
            } else {
                this.$toast(this.$t('cannotEmpty', { xx: this.$t('numberOfDiners') }));
            }
        },
        goUrl(item) {
            useMerchaStore().setOrderMode(item.id);
            this.$router.replace({ path: item.url, query: item.query });
        },
        async updateDingStyle(data) { 
            await update_ding_style(data).catch((err) => console.log('error')); },
        getWeekTime() {
            let obj = this.merchantInfo.businessTimeSettingVO.weekAvailableTimeVO;
            const mergedArray = Array.from({ length: 7 }, (_, i) => obj[i + 1] ? obj[i + 1] : [{ dayNum: i + 1 }]);
            const currentDay = this.$dayjs().day();
            return mergedArray.map((item, index) => {
                return item.map((v) => {
                    let value = { ...v };
                    value.weekday = weekdays()[index + 1];
                    value.isToday = value.dayNum === currentDay || (value.dayNum === 7 && currentDay === 0);
                    return value;
                });
            });
        },
        getDayTime() {
            const dayAvailableTimeVO = this.merchantInfo.businessTimeSettingVO.dayAvailableTimeVO;
            const currentDay = this.$dayjs().day();
            const newArr = [];
            const weeks = weekdays();
            for (let key in weeks) {
                let dayArr = dayAvailableTimeVO.map((v) => {
                    let item = { ...v };
                    item.dayNum = key; item.weekday = weeks[key];
                    item.isToday = item.dayNum == currentDay || (item.dayNum == 7 && currentDay === 0);
                    return item;
                });
                newArr.push(dayArr);
            }
            return newArr;
        },
        getWeekday([value]) { return value.weekday; },
        async getTable(id) {
            this.isLoading = true;
            const { data } = await getTableMsg({ id });
            this.tableMsg = data;
            useGlobalStore().setSeatNum(data?.name);
        }
    }
};
</script>

<style lang="scss" scoped>
.qrOrder {
    display: flex; flex-direction: column; align-items: center; min-height: 100vh;
    .headers {
        display: flex; flex-direction: column; justify-content: center; align-items: center; margin-top: 53px;
        .logo-box { width: 50px; height: 50px; min-width: 50px; box-sizing: border-box; overflow: hidden; border-radius: 5px;
            .logo { width: 50px; height: 50px; padding: 0; margin: 0; }
        }
        .merchantName { color: #000000; font-size: 16px; line-height: 22px; font-weight: 500; margin-top: 10px; text-align: center; width: 330px; }
        .closeImg { height: 108px; width: 132px; margin-top: 40px; margin-bottom: 15px; }
        .warnText { color: #222222; font-weight: 400; font-size: 14px; line-height: 20px; }
        .tip { width: 109px; height: 83px; margin-top: 53px; margin-bottom: 27px; }
        .tipText { font-size: 14px; font-weight: 400; line-height: 20px; }
    }
    .noBussiness { width: 100%; padding: 0 58px; box-sizing: border-box; }
    .contents {
        display: flex; justify-content: center; align-items: center; flex-direction: column;
        .seat {
            margin-top: 40px;
            .seatNum { font-size: 30px; color: #000000; font-weight: 500; line-height: 42px; text-align: center; }
            .note { color: #666666; font-size: 14px; line-height: 20px; font-weight: 400; text-align: center; }
            .ipt { width: 315px; border: 1px solid #e5e5e5; height: 60px; border-radius: 10px; display: flex; align-items: center; justify-content: center; color: #000000; font-size: 16px; box-sizing: border-box; line-height: 22px; }
        }
        .keyboard {
            margin: 25px 0 40px 0; display: flex; flex-wrap: wrap; width: 280px;
            .item {
                height: 60px; width: 90px; border-radius: 15px; border: 1px solid #e5e5e5; display: flex; justify-content: center; align-items: center;
                color: #000000; font-size: 18px; line-height: 25px; font-weight: 500; margin: 5px 5px 0 0; box-sizing: border-box; cursor: pointer;
                &:nth-child(3n) { margin: 5px 0 0 0; }
            }
            .otherItem {
                height: 60px; width: 185px; border-radius: 15px; border: 1px solid #e5e5e5; display: flex; justify-content: center; align-items: center;
                color: #000000; font-size: 14px; line-height: 20px; font-weight: 500; margin: 5px 0 0 0; box-sizing: border-box; cursor: pointer;
            }
            .close { width: 28px; height: 18px; }
            .activeItem { color: #7469f4; border: 1px solid #d4d0ff; }
        }
    }
    .footer {
        background-color: #7469f4; width: 250px; height: 50px; margin-bottom: 30px; display: flex; justify-content: center;
        align-items: center; color: #ffffff; font-size: 18px; font-weight: 500; border-radius: 30px; cursor: pointer;
    }
    .close_header {
        background-color: #efeff2; padding: 5px; height: 33px; font-size: 16px; font-weight: 400; line-height: 23px;
        color: #333333; margin-top: 50px; display: flex; justify-content: center; align-items: center;
    }
    .close_content {
        &--contentWrp {
            width: inherit; box-sizing: border-box; padding: 10px 0; display: flex; justify-content: space-between;
            &-date { color: #333333; font-size: 14px; line-height: 20px; font-weight: 400; }
            &--time {
                display: flex; flex-direction: column; text-align: right;
                .text { font-size: 14px; line-height: 20px; font-weight: 400; color: #333333; }
                .text ~ .text { margin-top: 8px; }
            }
        }
    }
}
.mr-10 { margin-right: 5px !important; }
</style>
