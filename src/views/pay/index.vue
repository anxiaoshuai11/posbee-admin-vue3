<template>
    <div>
        <div class="w-100">
            <SubTitle :title="$t('pay')"></SubTitle>
        </div>
        <div class="default-card mb-12">
            <Tab :tabArr.sync="tabArr" :activeIndex.sync="activeIndex"></Tab>
        </div>
        <!-- 支付方式 -->
        <PayWay v-show="activeIndex === 0" :orderTypeOptions="orderTypeOptions"></PayWay>
        <!-- 税& -->
        <TaxOthers v-show="activeIndex === 1"></TaxOthers>
        <!-- 服务费 -->
        <Service v-show="activeIndex === 2" :orderTypeOptions="orderTypeOptions"></Service>
        <!-- 退款设置 -->
        <RefundSetting v-show="activeIndex === 3" :orderTypeOptions="orderTypeOptions"></RefundSetting>
        <!-- 小费设置 -->
        <TipSetting v-show="activeIndex === 4" :orderTypeOptions="orderTypeOptions"></TipSetting>
    </div>
</template>

<script>
import PayWay from './payway/index.vue';
import TaxOthers from './taxOthers/index.vue';
import Service from './service/index.vue';
import RefundSetting from './refundSetting/index.vue';
import TipSetting from './tipSetting/index.vue';
import Tabs from '@/views/pay/components/Tabs.vue';
import { language_dingstyle_map } from '@/api/modules/language';
import { mapState } from 'vuex';
export default {
    name: 'pay-set',
    components: {
        PayWay,
        TaxOthers,
        RefundSetting,
        TipSetting,
        Service,
        Tabs
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    data() {
        return {
            tabArr: [{ text: this.$t('paymentMethods') }, { text: this.$t('taxAndother') }, { text: this.$t('serviceCharge') }, { text: this.$t('refundSet') }, { text: this.$t('tipSetting') }],
            activeIndex: 0,
            orderTypeOptions: {
                delivery: this.$t('delivery'),
                pickup: this.$t('pickup'),
                dineIn: this.$t('dine'),
                curbside: this.$t('carPickUp'),
                walkIn: this.$t('walkIn')
            }
        };
    },
    mounted() {
        if (this.$route.params?.hasOwnProperty('tabIndex')) {
            this.activeIndex = this.$route.params?.tabIndex;
        }
        this.getOrderTypeMap();
    },
    methods: {
        //获取订单类型映射
        getOrderTypeMap() {
            language_dingstyle_map(this.merchantDetail.merchantId).then((res) => {
                this.orderTypeOptions = {
                    ...this.orderTypeOptions,
                    ...res
                };
            });
        }
    }
};
</script>

<style lang="scss" scoped>
.title {
    font-weight: bold;
    font-size: 24px;
}
</style>
