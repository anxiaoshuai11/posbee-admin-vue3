<template>
    <div class="order-complete-sms-setting">
        <TabButton :tabData.sync="tabList" :activeIndex.sync="tabIndex" class="mt-2 mx-2" @change="changeTab" />

        <!-- POS订单 -->
        <PosOrderSmsSetting v-show="tabIndex === 0" :orderData="orderData" @refresh="init" :pointsEnable="pointsEnable" :paymentToVipEnable="paymentToVipEnable" :featureEnable="featureEnable" />

        <!-- Kiosk订单 -->
        <KioskOrderSmsSetting v-show="tabIndex === 1" :orderData="orderData" @refresh="init" :pointsEnable="pointsEnable" :paymentToVipEnable="paymentToVipEnable" :featureEnable="featureEnable" />

        <!-- 在线点餐订单 -->
        <OnlineOrderSmsSetting v-show="tabIndex === 2" :pointsEnable="pointsEnable" :paymentToVipEnable="paymentToVipEnable" :featureEnable="featureEnable" />
    </div>
</template>

<script>
//订单完成后短信设置
import TabButton from '@/components/TabButtonBorder/TabButtonBorder.vue';
import PosOrderSmsSetting from './PosOrderSmsSetting.vue';
import KioskOrderSmsSetting from './KioskOrderSmsSetting.vue';
import OnlineOrderSmsSetting from './OnlineOrderSmsSetting.vue';
import { order_base_get } from '@/api/modules/order';
import { point_setting_get } from '@/api/modules/customer';
import { merchant_review_config_detail } from '@/api/modules/review';
import { mapState } from 'vuex';

export default {
    name: 'OrderCompleteSmsSetWing',
    components: {
        TabButton,
        PosOrderSmsSetting,
        KioskOrderSmsSetting,
        OnlineOrderSmsSetting
    },
    data() {
        return {
            tabList: [{ title: this.$t('posOrder') }, { title: this.$t('kioskOrder') }, { title: this.$t('onlineOrderingOrder') }],
            tabIndex: 0,
            //积分获取是否开启
            pointsEnable: false,
            //支付即会员是否开启
            paymentToVipEnable: false,
            //评价功能是否开启
            featureEnable: false,
            orderData: {}
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail', 'currentOrganization']),
        organizationId() {
            //如果是免密登录，currentOrganization中就不会有organizationId，只能取merchantDetail中的
            return this.currentOrganization?.organizationId || this.merchantDetail.organizationId;
        }
    },
    created() {
        this.init();
    },
    methods: {
        changeTab(val) {
            this.tabIndex = val;
        },
        async init() {
            if (!this.merchantDetail?.merchantId) {
                return;
            }
            let params1 = {
                merchantId: this.merchantDetail.merchantId,
                organizationId: this.organizationId
            };
            // 先获取积分配置和评价配置
            const [pointRes, reviewRes] = await Promise.all([point_setting_get(params1), merchant_review_config_detail(this.merchantDetail.merchantId)]);
            // 设置 pointsEnable 等配置
            this.pointsEnable = pointRes.pointsEnable === 1;
            this.paymentToVipEnable = pointRes.paymentToVipEnable === 1;
            this.featureEnable = reviewRes.featureEnabled;
            // 最后获取订单数据，确保 pointsEnable 等已经设置好
            const params2 = {
                merchantId: this.merchantDetail.merchantId
            };
            const orderRes = await order_base_get(params2);
            this.orderData = orderRes;
        }
    }
};
</script>

<style scoped lang="scss">
.order-complete-sms-setting {
    width: 100%;
}
</style>
