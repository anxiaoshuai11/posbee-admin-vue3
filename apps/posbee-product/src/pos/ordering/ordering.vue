<template>
    <div class="order">
        <a href="javascript:void(0);" class="order--liWrp" role="button" @click="toPageFun(item)" v-for="(item, index) in uselanguageDiningList" :key="index">
            <img class="icon" :src="item.imgUrl" alt="icon" />
            <div class="order--liWrp--textWrp">
                <div class="text">{{ item.name }}</div>
                <!-- <div>Good taste</div> -->
            </div>
        </a>
        <Popup v-model:show="popupShow" @confirm="confirm" />
        <!-- 休息中弹框 -->
        <RestingPopup v-model:show="restingPopupShow"></RestingPopup>
        <!-- 登录信息超时弹窗 -->
        <LoginTimeoutModal />
    </div>
</template>

<script>
import { update_ding_style, get_online_setting } from '@/api/modules/home.js';
import { showLoadingToast, closeToast } from 'vant';
import Popup from '@/pos/order/components/Popup.vue';
import RestingPopup from '@/pos/home/components/RestingPopup.vue';
import Tabbar from '@/mixins/tabbar';
import { useMainStore } from '@/store'
import { useMerchaStore } from '@/store/mercha'
import { useLanguageStore } from '@/store/language'
import { useAddressStore } from '@/store/address'

export default {
    components: {
        RestingPopup,
        Popup
    },
    data() {
        return {
            popupShow: false,
            isToOrder: false,
            //  休息中弹框
            restingPopupShow: false
        };
    },
    mixins: [Tabbar],
    computed: {
        userInfo() { return useMainStore().userInfo },
        isLogin() { return useMainStore().isLogin },
        merchantInfo() { return useMainStore().merchantInfo },
        diningStyleVO() { return useMainStore().diningStyleVO },
        orderMode() { return useMainStore().orderMode },
        isOpeningHours() { return useMainStore().isOpeningHours },
        deliveryAddress() { return useMainStore().deliveryAddress },
        appointmentTime() { return useMainStore().appointmentTime },
        uselanguageDiningList() { return useLanguageStore().uselanguageDiningList },
        isPopupShow() {
            const { pauseBusinessType, orderAheadEnable } = this.merchantInfo;
            // 不在营业时间, 并且开启提前点餐, 没有选择预约时间，或者当前时间超过预约时间, 没有暂停营业
            return !!((!this.isOpeningHours && orderAheadEnable && !this.appointmentTime && pauseBusinessType !== 1) || this.$dayjs().isAfter(this.appointmentTime));
        }
    },
    mounted() {},
    activated() {
        // if (this.isPopupShow) {
        // 	this.popupShow = true
        // 	return
        // }
        this.initData();
    },
    // 底部导航栏点击事件
    /* TODO: onTabItemTap not available in Vue 3 SPA */
    onTabItemTap(e) {
        this.$gtagFun('type_TabFood');
    },
    methods: {
        setOrderMode(...args) { return useMerchaStore().setOrderMode(...args) },
        setMerchantInfo(...args) { return useMainStore().setMerchantInfo(...args) },
        toPageFun(item) {
            this.$gtagFun(`type_Guide_${item.fieldName}`);
            const { pauseBusinessType } = this.merchantInfo;
            // 保存就餐方式
            this.setOrderMode(item.id);
            if (item.id === 2 && JSON.stringify(this.deliveryAddress) === '{}') {
                this.toAddres();
                return;
            }
            if (this.isPopupShow) {
                this.popupShow = true;
                return;
            }
            // 菜单id
            const channelOrderingId = this.orderMode;
            // 记住上一次点餐方式
            if (this.isLogin) {
                const data = {
                    dingStyleId: channelOrderingId,
                    merchantId: this.merchantInfo.merchantId
                };
                this.updateDingStyle(data);
            }
            this.toOrder(channelOrderingId);
        },
        async updateDingStyle(data) {
            const res = await update_ding_style(data).catch((err) => {
                console.log('error');
            });
        },
        // 跳转到点餐列表
        toOrder(channelOrderingId) {
            this.$router.push({
                path: '/pos/order/index',
                query: {
                    channelOrderingId: channelOrderingId
                }
            });
        },
        // 跳转到选择地址页面
        toAddres() {
            this.$router.push({
                path: '/pos/address/index',
                query: {
                    select: 1
                }
            });
        },
        /** 获取商家线上配置 */
        async getOnlineSetting() {
            try {
                showLoadingToast({ message: this.$t('loading'), forbidClick: true, duration: 0 });
                const res = await get_online_setting({
                    merchantId: this.merchantInfo.merchantId
                });
                if (res.code == 200) {
                    // 将商户线上配置存入vuex
                    this.setMerchantInfo(res.data);
                }
            } catch (e) {
                //TODO handle the exception
                console.log('获取商家线上配置失败');
            } finally {
                closeToast();
            }
        },
        async initData() {
            await this.getOnlineSetting();

            const { pauseBusinessType } = this.merchantInfo;
            // 暂停营业
            if (pauseBusinessType === 1) {
                this.restingPopupShow = true;
                return;
            }

            // 从地址页返回（对齐 uni-app address 页 onUnload：prePage(1).isToOrder = true）
            try {
                if (sessionStorage.getItem('pos_ordering_isToOrder')) {
                    sessionStorage.removeItem('pos_ordering_isToOrder');
                    return;
                }
            } catch (e) {
                /* ignore */
            }
            if (this.isToOrder) {
                this.isToOrder = false;
                return;
            }
            // 选中的就餐方式后台已关闭
            if (!this.uselanguageDiningList.some((item) => item.id === this.orderMode)) {
                // this.setOrderMode(0)
                return;
            }
            // 如果只有一种点餐方式直接进入点餐页面
            if (this.uselanguageDiningList.length === 1) {
                let [item] = this.uselanguageDiningList;
                this.toPageFun(item);
                return;
            }
            if (this.orderMode && this.isOpeningHours) {
                this.toOrder(this.orderMode);
            }
        },
        confirm() {}
    }
};
</script>

<style lang="scss" scoped>
.order {
    width: 100%;
    height: calc(100vh - 56px);
    padding: 20px 16px;
    box-sizing: border-box;
    background-color: #f7f7f7;

    &--liWrp {
        width: 100%;
        height: 120px;
        display: flex;
        justify-content: flex-start;
        align-items: center;
        background-color: #ffffff;
        border-radius: 8px;
        padding: 0 16px;
        box-sizing: border-box;
        margin-bottom: 20px;

        .icon {
            width: 66px;
            height: 66px;
            margin: 0;
        }

        &--textWrp {
            margin-left: 16px;

            .text {
                font-size: 16px;
                font-weight: bold;
                line-height: 22.5px;
                color: #333333;
            }

            .remark {
                color: #999999;
                font-size: 12px;
                font-weight: 400;
                line-height: 17px;
            }
        }
    }
}
</style>
