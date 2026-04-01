<template>
    <div class="item">
        <Liner class="liner" />
        <div class="contentWrp">
            <div class="item--contentWrp">
                <div class="item--contentWrp--content">
                    <div>
                        <div class="item--contentWrp-title">
                            <div class="item--contentWrp-title--name">{{ meal.goodsName }}</div>
                        </div>
                        <div class="u-line-2">
                            <span class="item--contentWrp-remark" v-if="meal.skuName">{{ meal.skuName }}</span>
                            <span v-if="meal.skuName">/</span>
                            <span class="item--contentWrp-remark" v-for="(item, index) in meal.attrItems" :key="index">
                                <span v-if="index != 0">/</span>
                                <span>{{ item.name }}</span>
                                <span v-if="item.price" class="mg-5">(${{ item.price }})</span>
                                <span class="mg-5" v-if="item.num > 1">x{{ item.quantity }}</span>
                            </span>
                        </div>
                    </div>
                    <div class="item--imageWrp" v-if="meal.image">
                        <img class="image" :src="meal.image" alt="meal" />
                    </div>
                </div>
                <div class="item--contentWrp--priceWrp">
                    <div class="text">$ {{ meal.price }}</div>
                    <div class="quantity">x{{ meal.quantity }}</div>
                </div>
            </div>
        </div>
        <div class="remark" v-if="meal.note">{{ meal.note }}</div>
    </div>
</template>

<script>
import Liner from '@/components/Liner/Liner.vue';

export default {
    components: { Liner },
    props: {
        meal: { type: Object, default: () => ({}) }
    },
    computed: {
        total() { return this.meal.totalAmount + this.meal.modifierAmount; }
    }
};
</script>

<style lang="scss" scoped>
.item {
    width: 100%; min-height: 116px; box-sizing: border-box;
    > .contentWrp { display: flex; }
    &--imageWrp {
        width: 60px; height: fit-content; min-width: 60px; background-color: #f0f0f0; border-radius: 10px;
        .image { display: block; width: 100%; border-radius: 10px; }
    }
    &--contentWrp {
        flex: 1; min-height: 60px;
        &--content { display: flex; justify-content: space-between; margin-bottom: 10px; }
        &-title { display: flex; justify-content: space-between;
            &--name { font-weight: bold; font-size: 14px; line-height: 20px; margin-bottom: 5px; color: #333333; }
        }
        &-remark { font-weight: 400; font-size: 13px; line-height: 18px; color: #666666; }
        &--priceWrp {
            display: flex; justify-content: space-between; margin-top: 5px;
            .text { font-weight: bold; font-size: 14px; line-height: 20px; color: #f55a56; }
            .quantity { font-size: 14px; line-height: 17px; font-weight: 400; color: #000000; }
        }
    }
}
.remark { padding: 8px; font-size: 12px; color: #666; background-color: #fafafa; border-radius: 5px; margin-top: 5px; }
.liner { width: 100%; margin-bottom: 5px; }
.mg-5 { margin-left: 3px; }
</style>
