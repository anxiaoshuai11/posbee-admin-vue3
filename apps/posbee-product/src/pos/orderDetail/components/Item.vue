<template>
    <!-- 退菜不显示 -->
    <div class="item" v-show="meal.dishType != 1">
        <Liner class="liner" />
        <div class="contentWrp">
            <div class="item--contentWrp">
                <div class="item--contentWrp--content">
                    <div>
                        <div class="item--contentWrp-title">
                            <div class="item--contentWrp-title--name">{{ meal.mealName }}</div>
                        </div>
                        <div>
                            <span class="item--contentWrp-remark" v-if="mealName.length">{{ mealName }}</span>
                            <div class="item--contentWrp-remark" v-for="(item, index) in orderModifierInfoVOList" :key="index">
                                <span>{{ item.modifierName }}</span>
                                <span v-if="item.unitAmount" class="mg-5">(${{ numberFilter(monyeFilters(item.totalAmount, item.quantity)) }})</span>
                                <span class="mg-5" v-if="item.quantity > 1">x{{ quantityFilters(item.quantity, meal.quantity) }}</span>
                                <span class="item--contentWrp-remark--tag" v-if="item.isTaxExempt" style="margin-left: 5px">
                                    {{ $t('taxFree') }}
                                </span>
                            </div>
                            <div class="item--contentWrp-remark--discountOff" v-if="meal.happyHourDiscountRate">
                                {{ $t('discountOff', { discount: meal.happyHourDiscountRate + '%' }) }}
                            </div>
                        </div>
                    </div>
                    <div class="item--imageWrp" v-if="meal.image">
                        <img class="image" :src="meal.image" alt="" />
                    </div>
                </div>

                <div class="item--contentWrp--priceWrp">
                    <div class="text">
                        <div :class="lang === 'es' ? 'esBuyOneGetOne' : 'buyOneGetOne'" v-if="meal.bogoQuantity && meal.bogoSettingId">
                            {{ $t('buyOneGetOne') }}
                        </div>
                        <div class="bogoText" v-if="meal.bogoQuantity">
                            <div>$ {{ numberFilter(realTotal, "00") }}</div>
                            <div class="realContent">$ {{ numberFilter(total, "00") }}</div>
                        </div>
                        <div class="happyHourDiscountText" v-else-if="meal.happyHourDiscountRate">
                            <div>$ {{ numberFilter((meal.unitPrice * meal.quantity + meal.modifierAmount), "00") }}</div>
                            <div class="happyHourDiscountContent">$ {{ numberFilter(total, "00") }}</div>
                        </div>
                        <div class="free" v-else-if="meal.spendRewardId">{{ numberFilter($t('free')) }}</div>
                        <div v-else>$ {{ numberFilter(total, "00") }}</div>
                    </div>
                    <div class="quantity">x{{ meal.quantity }}</div>
                </div>
                <div class="item--contentWrp--priceWrp">
                    <div class="text" style="font-size: 12px" v-show="meal.foodDiscountSumPrice">
                        -${{ divide100(meal.foodDiscountSumPrice) }} ({{ meal.foodDiscountPercent }}%off
                        <span v-show="meal.foodDiscountReason">/{{ meal.foodDiscountReason }}</span>
                        )
                    </div>
                </div>
            </div>
        </div>
        <div class="remark" v-if="meal.note">{{ meal.note }}</div>
        <div class="itemTag" v-if="meal.isTaxExempt">{{ $t('taxFree') }}</div>
    </div>
</template>

<script>
import { divide100 } from '@/utils/calculate';
import { numberFilter } from '@/utils/filter.js';
import Liner from '@/components/Liner/Liner.vue';
import { useMainStore } from '@/store'
import { useLanguageStore } from '@/store/language'
export default {
    components: {
        Liner
    },
    props: {
        meal: {
            type: Object,
            default: () => {
                return {};
            }
        }
    },
    data() {
        return {};
    },
    computed: {
        lang() { return useLanguageStore().lang },
        total() {
            return this.meal.totalAmount + this.meal.modifierAmount;
        },
        realTotal() {
            return this.meal.totalAmount + this.meal.modifierAmount - this.meal.bogoQuantity * this.meal.unitPrice;
        },
        mealName() {
            return this.meal.mealSpecification ? this.meal.mealSpecification?.name : '';
        },
        orderModifierInfoVOList() {
            return this.meal.orderModifierInfoVOList.filter((v) => v.quantity !== 0);
        }
    },
    methods: {
        divide100,
        numberFilter,
        quantityFilters(val, meal) {
            let quantity = val / meal;
            return quantity > 1 ? quantity : 1;
        },
        monyeFilters(val, quantity) {
            return val / quantity;
        }
    }
};
</script>

<style lang="scss" scoped>
.item {
    width: 100%;

    box-sizing: border-box;

    > .contentWrp {
        display: flex;
    }

    &--imageWrp {
        width: 60px;
        height: 60px;
        min-width: 60px;
        display: flex;
        justify-content: center;
        align-items: center;
        border-radius: 10px;

        .image {
            display: block;
            border-radius: 10px;
            width: 100%;
            height: 100%;
            object-fit: cover;
        }
    }

    &--contentWrp {
        // min-width: calc(100% - 75px);
        flex: 1;
        min-height: 60px;

        &--content {
            display: flex;
            justify-content: space-between;
            margin-bottom: 10px;
        }

        &-title {
            display: flex;
            justify-content: space-between;

            &--name {
                font-weight: bold;
                font-size: 16px;
                line-height: 19.5px;
                margin-bottom: 5px;
                color: #333333;
                max-width: 200px;
                word-wrap: break-word;
            }
        }

        &-remark {
            font-weight: 400;
            font-size: 13px;
            line-height: 18px;
            color: #666666;
            margin-bottom: 5px;

            &--tag {
                // width: 26px;
                // height: 16px;
                padding: 4px 5px;
                font-size: 10px;
                text-align: center;
                color: #fff;
                background: #31c989;
                border-radius: 5px;
            }

            &--discountOff {
                padding: 1.5px 5px;
                background-color: #f55a56;
                color: #fefefe;
                border-radius: 5px;
                display: flex;
                align-items: center;
                width: max-content;
                margin: 5px;
            }
        }

        &--priceWrp {
            display: flex;
            justify-content: space-between;
            margin-top: 5px;

            .text {
                font-weight: bold;
                font-size: 16px;
                line-height: 19.5px;
                color: #f55a56;

                .bogoText {
                    display: flex;

                    align-items: center;

                    .realContent {
                        font-size: 13px;
                        line-height: 16.5px;
                        font-weight: 400;
                        color: #666666;
                        margin-left: 5px;
                        text-decoration: line-through;
                    }
                }
                .happyHourDiscountText {
                    display: flex;

                    align-items: center;
                }
                .happyHourDiscountContent {
                    font-size: 13px;
                    line-height: 16.5px;
                    font-weight: 400;
                    color: #666666;
                    margin-left: 10px;
                    text-decoration: line-through;
                }
            }

            .quantity {
                font-size: 16px;
                line-height: 16.5px;
                font-weight: 400;
                color: #000000;
            }
        }
    }

    .no-image {
        display: flex;
        align-items: center;
    }
}

.itemTag {
    padding: 2px 5px;
    font-size: 11px;
    color: #fff;
    background: #31c989;
    border-radius: 5px;
    height: 20px;
    display: inline-block;
    vertical-align: middle;
    text-align: center;
    margin: 5px 0;
    line-height: 18px;
}

.remark {
    padding: 8px;
    font-size: 12px;
    color: #666;
    background-color: #fafafa;
    border-radius: 5px;
    margin-top: 5px;
}

.liner {
    width: 100%;
    margin-bottom: 5px;
}

.mg-5 {
    margin-left: 2.5px;
}

.buyOneGetOne {
    width: fit-content;
    height: 20px;
    margin-top: 5px;
    margin-bottom: 5px;
    padding-right: 7px;
    padding-left: 7px;
    color: #f8e891;
    background-image: url('@/assets/images/order/buyOneGoOne.svg');
    background-repeat: no-repeat;
    background-position: right center;
    /* 靠右对齐 */
    background-size: auto 100%;
    /* 高度撑满，宽度按比例缩放 */
    display: flex;
    align-items: center;
    border-radius: 4px;
    font-size: 11px;
}
.esBuyOneGetOne {
    width: fit-content;
    height: 20px;
    margin-top: 5px;
    margin-bottom: 5px;
    padding-right: 7px;
    padding-left: 7px;
    color: #f8e891;
    background-image: url('@/assets/images/order/buyOneGoOne.svg');
    background-repeat: no-repeat;
    background-position: center center;
    background-size: cover;
    background-origin: padding-box;
    background-clip: padding-box;
    /* 覆盖整个元素包括padding区域 */
    display: flex;
    align-items: center;
    border-radius: 4px;
    font-size: 11px;
    box-sizing: border-box;
}

.free {
    color: #f55a56;
    font-size: 14px;
    font-weight: 500;
}
</style>
