<template>
    <div class="item">
        <Liner class="liner" />
        <div class="contentWrp">
            <div class="item--contentWrp">
                <div class="item--contentWrp--content">
                    <div>
                        <div class="item--contentWrp-title">
                            <div class="item--contentWrp-title--name">{{ meal.mealName }}</div>
                        </div>
                        <div class="u-line-2">
                            <span class="item--contentWrp-remark" v-if="mealName.length">{{ mealName }}</span>
                            <span v-if="mealName.length && orderModifierInfoVOList.length">/</span>
                            <span class="item--contentWrp-remark" v-for="(item, index) in orderModifierInfoVOList" :key="index">
                                <span v-if="index != 0">/</span>
                                <span>{{ item.modifierName }}</span>
                                <span v-if="item.unitAmount" class="mg-5">(${{ numberFilter(monyeFilters(item.totalAmount, meal.quantity)) }})</span>
                                <span class="mg-5" v-if="item.quantity > 1">x{{ quantityFilters(item.quantity, meal.quantity) }}</span>
                            </span>
                        </div>
                    </div>
                    <div class="item--imageWrp" v-if="meal.image">
                        <img class="image" :src="meal.image" alt="meal" style="width: 60px; height: 60px; border-radius: 10px; object-fit: cover;" />
                    </div>
                </div>
                <div class="item--contentWrp--priceWrp">
                    <div class="text">$ {{ numberFilter(total, '00') }}</div>
                    <div class="quantity">x{{ meal.quantity }}</div>
                </div>
            </div>
        </div>
        <div class="remark" v-if="meal.note">{{ meal.note }}</div>
        <div class="itemTag" v-if="meal.taxFee === 0">{{ $t('taxFree') }}</div>
    </div>
</template>

<script>
import Liner from '@/components/Liner/Liner.vue';
import { numberFilter } from '@/utils/filter.js';

export default {
    components: { Liner },
    props: {
        meal: { type: Object, default: () => ({}) }
    },
    computed: {
        total() { return this.meal.totalAmount + this.meal.modifierAmount; },
        mealName() { return this.meal.mealSpecification ? this.meal.mealSpecification?.name : ''; },
        orderModifierInfoVOList() { return this.meal.orderModifierInfoVOList?.filter((v) => v.quantity !== 0) || []; }
    },
    methods: {
        numberFilter(val, fmt) { return typeof numberFilter === 'function' ? numberFilter(val, fmt) : val; },
        quantityFilters(val, meal) { let q = val / meal; return q > 1 ? q : 1; },
        monyeFilters(val, quantity) { return val / quantity; }
    }
};
</script>

<style lang="scss" scoped>
.item {
    width: 100%; box-sizing: border-box;
    > .contentWrp { display: flex; }
    &--imageWrp { width: 60px; height: 60px; display: flex; justify-content: center; align-items: center; border-radius: 10px; }
    &--contentWrp {
        flex: 1; min-height: 60px;
        &--content { display: flex; justify-content: space-between; margin-bottom: 10px; }
        &-title { display: flex; justify-content: space-between;
            &--name { font-weight: bold; font-size: 14px; line-height: 20px; margin-bottom: 5px; color: #333333; max-width: 200px; word-wrap: break-word; }
        }
        &-remark { font-weight: 400; font-size: 13px; line-height: 18px; color: #666666; }
        &--priceWrp {
            display: flex; justify-content: space-between; margin-top: 5px;
            .text { font-weight: bold; font-size: 14px; line-height: 20px; color: #f55a56; }
            .quantity { font-size: 14px; line-height: 17px; font-weight: 400; color: #000000; }
        }
    }
}
.itemTag { padding: 2px 5px; font-size: 11px; color: #fff; background: #31c989; border-radius: 5px; height: 20px; display: inline-block; vertical-align: middle; text-align: center; margin: 5px 0; line-height: 18px; }
.remark { padding: 8px; font-size: 12px; color: #666; background-color: #fafafa; border-radius: 5px; margin-top: 5px; }
.liner { width: 100%; margin-bottom: 5px; }
.mg-5 { margin-left: 3px; }
</style>
