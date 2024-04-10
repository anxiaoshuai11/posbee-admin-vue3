<template>
    <div>
        <div class="w-100">
            <SubTitle :title="$t('pay')"></SubTitle>
        </div>
        <div class="default-card mt-1 mb-16 pl-40">
            <!--            <Tab :tabArr.sync="tabArr" :activeIndex.sync="activeIndex"></Tab>-->
            <Tabs :tabs="tabArr" :activeIndex.sync="activeIndex"></Tabs>
        </div>
        <!-- 支付方式 -->
        <PayWay v-show="activeIndex === 0"></PayWay>
        <!-- 税& -->
        <TaxOthers v-show="activeIndex === 1"></TaxOthers>
        <!-- 退款设置 -->
        <RefundSetting v-show="activeIndex === 2"></RefundSetting>
    </div>
</template>

<script>
import PayWay from './payway/index.vue'
import TaxOthers from './tax-others/index.vue'
import RefundSetting from './refund-setting/index.vue'
import Tabs from "@/views/pay/components/Tabs.vue";
export default {
    components: {
        PayWay,
        TaxOthers,
        RefundSetting,
        Tabs
    },
    data() {
        return {
            tabArr: [
                { text: this.$t('paymentMethods') },
                { text: this.$t('taxAndother') },
                { text: this.$t('refundSet') },
            ],
            activeIndex: 0,
        }
    },
    created() {
        this.$nextTick(() => {
            if (this.$route.params?.tabIndex !== undefined) {
                this.activeIndex = this.$route.params?.tabIndex
            }
        })

    },
}
</script>

<style lang="scss" scoped>
.title {
  font-weight: bold;
  font-size: 24px;
}
</style>
