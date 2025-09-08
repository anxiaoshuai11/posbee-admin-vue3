<template>
    <div>
        <div class="w-100">
            <SubTitle :title="$t('pay')"></SubTitle>
        </div>
        <div class="default-card mt-1 mb-16 pl-40">
            <!--<Tab :tabArr.sync="tabArr" :activeIndex.sync="activeIndex"></Tab>-->
            <Tabs :tabs="tabArr" :activeIndex.sync="activeIndex"></Tabs>
        </div>
        <!-- 支付方式 -->
        <PayWay v-show="activeIndex === 0"></PayWay>
        <!-- 税& -->
        <TaxOthers v-show="activeIndex === 1"></TaxOthers>
        <!-- 服务费 -->
        <Service v-show="activeIndex === 2"></Service>
        <!-- 退款设置 -->
        <RefundSetting v-show="activeIndex === 3"></RefundSetting>
        <!-- 小费设置 -->
        <TipSetting v-show="activeIndex === 4"></TipSetting>
    </div>
</template>

<script>
import PayWay from './payway/index.vue';
import TaxOthers from './tax-others/index.vue';
import Service from './service/index.vue';
import RefundSetting from './refund-setting/index.vue';
import TipSetting from './tip-setting/index.vue';
import Tabs from '@/views/pay/components/Tabs.vue';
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
    data() {
        return {
            tabArr: [{ text: this.$t('paymentMethods') }, { text: this.$t('taxAndother') }, { text: this.$t('serviceCharge') }, { text: this.$t('refundSet') }, { text: this.$t('tipSetting') }],
            activeIndex: 0
        };
    },
    created() {
        this.$nextTick(() => {
            if (this.$route.params?.tabIndex !== undefined) {
                this.activeIndex = this.$route.params?.tabIndex;
            }
        });
    }
};
</script>

<style lang="scss" scoped>
.title {
    font-weight: bold;
    font-size: 24px;
}
</style>
