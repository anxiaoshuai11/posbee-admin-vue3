<template>
    <div class="header-count">
        <!-- 未售餐品 -->
        <div class="common-box">
            <TextPopoverTips class="d-flex align-items-center" :label="$t('mealSaleReport.saledMeal')" value="costTips" text-tips="mealSaleReport.saledMealTips" />
            <div class="count">{{ saleCounts.saleMealNum }}</div>
        </div>
        <!-- 总销量 -->
        <div class="common-box">
            <TextPopoverTips class="d-flex align-items-center" :label="$t('mealSaleReport.quantity')" value="reallyAmount" text-tips="mealSaleReport.quantityTips" />
            <div class="count">{{ saleCounts.totalSaleNum }}</div>
        </div>
        <!-- 总销售额 -->
        <div class="common-box">
            <TextPopoverTips class="d-flex align-items-center" :label="$t('mealSaleReport.totalAmount')" value="menuAbout" text-tips="mealSaleReport.totalAmountTips" />
            <div class="count">{{ dealPrice(saleCounts.totalAmount) }}</div>
        </div>
        <!-- 未售餐品 -->
        <div class="common-box">
            <TextPopoverTips class="d-flex align-items-center" :label="$t('mealSaleReport.unsale')" value="paymentRelated" text-tips="mealSaleReport.unsaleTips" />
            <div class="count">{{ saleCounts.unSaleMealNum }}</div>
        </div>
    </div>
</template>
<script>
import { dealPrice } from '@/utils/calculate.js';
import TextPopoverTips from '@/views/report/components/TextPopoverTips.vue';
export default {
    components: { TextPopoverTips },
    props: {
        saleCounts: {
            type: Object,
            default: () => {}
        }
    },
    methods: {
        dealPrice
    }
};
</script>
<style lang="scss" scoped>
.header-count {
    display: flex;
    gap: 20px;
    width: 100%;
    margin: 20px 0;
    font-size: 20px;
    color: #666;
    .common-box {
        background: #fff;
        flex: 1;
        padding: 20px 50px;
        .count {
            color: #695aff;
            font-size: 28px;
            margin-top: 16px;
            font-weight: 700;
        }
    }
}
</style>
