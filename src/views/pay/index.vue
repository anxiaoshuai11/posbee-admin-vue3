<template>
    <div>
        <div class="default-card">
            <div class="w-100 px-40 pt-40">
                <SubTitle :title="$t('pay')"></SubTitle>
            </div>
            <Tab :tabArr.sync="tabArr" :activeIndex.sync="activeIndex" class="mt-3"></Tab>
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
import PayWay from './payway/index.vue';
import TaxOthers from './tax-others/index.vue'
import RefundSetting from './refund-setting/index.vue'
export default {
    components: {
        PayWay,
        TaxOthers,
        RefundSetting
    },
    data() {
        return {
            tabArr: [
                { text: this.$t('paymentMethods') },
                { text: this.$t('taxAndother') },
                { text: this.$t('refundSet') },
            ],
            activeIndex: 0
        };
    },
    created() {
        this.activeIndex = this.$route.params?.tabIndex
    },
    beforeRouteEnter(to, from, next) {
        if (from.name === 'product-recommend' || from.name === "product-list") {
            next(vm => {
                setTimeout(() => {
                    vm.$children[3].$refs.taxPopup.visible = true
                }, 5000);
            })
        }
        next()
    }
}

</script>