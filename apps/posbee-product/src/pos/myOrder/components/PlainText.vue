<template>
    <div class="plain" @click="onClick">
        <div class="over-hidden">
            <div class="onemeal" v-for="(oneMeal, mealIndex) in mealList" :key="mealIndex">
                <div class="meal-container">
                    <div class="meal--box">
                        <div class="meal--box-name">
                            <div class="dot"></div>
                            <div>{{ oneMeal.mealName }}</div>
                        </div>
                        <div class="meal--box-price" v-if="oneMeal.payStatus == 5 || oneMeal.totalAmount <= 0">--</div>
                        <div class="meal--box-price" v-else>${{ numberFilter(oneMeal.totalAmount, "00") }}</div>
                    </div>
                    <div>
                        <div class="meal-size" v-for="(modif, modifInd) in oneMeal.orderModifierInfoVOList" :key="modifInd">
                            <div>
                                <span style="margin-right: 2.5px">+</span>
                                {{ modif.modifierName }}({{ quantityFilters(modif.quantity, oneMeal.quantity) }}{{ $t('part') }})
                            </div>
                            <div v-if="modif.totalAmount">${{ monyeFilters(modif.totalAmount, 100) }}</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <div style="padding-left: 2.5px" v-if="moreShow">...</div>
    </div>
</template>

<script>import { useMainStore } from '@/store'
import { useLanguageStore } from '@/store/language'

export default {
    props: {
        mealList: {
            type: Array,
            default: () => {
                return [];
            }
        },
        orderNum: {
            type: Number,
            default: 0
        }
    },
    computed: {
        lang() { return useLanguageStore().lang },
        isPlural() {
            return this.orderNum > 1 && this.lang === 'en';
        },
        moreShow() {
            const midifLength = this.mealList.reduce((acc, current) => acc + current.orderModifierInfoVOList.length, 0) ?? 0;
            return midifLength + this.mealList.length > 2;
        }
    },
    created() {
        let [Meal] = this.mealList;
        this.oneMeal = Meal;
    },
    methods: {
        onClick() {
            this.$emit('click');
        },
        monyeFilters(val, quantity) {
            return (val / quantity).toFixed(2);
        },
        quantityFilters(val, meal) {
            let quantity = val / meal;
            return quantity > 1 ? quantity : 1;
        },
        mealSpecification(value) {
            if (Object.prototype.toString.call(value) === '[object Object]') return value.name;
            return value || '';
        }
    }
};
</script>

<style lang="scss" scoped>
.plain {
    width: inherit;
    padding-top: 18px;
    line-height: 20px;
    padding-left: 7.5px;
    .over-hidden {
        max-height: 40px;
        overflow: hidden;
    }
    .meal--box {
        display: flex;
        justify-content: space-between;
        color: #666666;
        font-size: 16px;
        &-name {
            display: flex;
            align-items: center;
            font-weight: 500;
            .dot {
                width: 5px;
                height: 5px;
                border-radius: 50%;
                background-color: #666666;
                margin-right: 5px;
            }
        }
    }
    .meal-size {
        font-size: 13px;
        font-weight: 400;
        color: #666666;
        display: flex;
        justify-content: space-between;
    }
}
</style>
