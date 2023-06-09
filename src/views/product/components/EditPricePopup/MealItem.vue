<template>
    <div class="meal-item min-h-60 d-flex justify-content-between align-items-center">
        <div class="d-flex align-items-center py-20">
            <b-form-checkbox
                class="mr-12"
                :checked="checked"
                :value="meal.mealId"
                @change="checkChangeFun"
            >
            </b-form-checkbox>
            <img style="width: 50px" class="mr-20" v-if="meal.image" :src="meal.image" alt="">
            <span>{{meal.name}}</span>
        </div>
        <div class="price-header d-flex align-items-center">{{priceText}}</div>
    </div>
</template>

<script>

    export default {
        props: {
            meal: {
                type: Object,
                default: () => {}
            },
            tableChecked: {
                type: Array,
                default: () => []
            }
        },
        data() {
            return {
                checked: null
            }
        },
        watch: {
            tableChecked: {
                handler(newVal) {
                    if (!newVal.length) {
                        this.checked = null
                        return
                    }
                    //取消了勾选
                    if (!newVal.includes(this.meal.mealId)) {
                        this.checked = null
                    } else if (newVal.includes(this.meal.mealId) && !this.checked) {
                        this.checked = this.meal.mealId
                    }
                },
                immediate: true
            }
        },
        computed: {
            priceText() {
                const {meal} = this
                if (meal.priceStrategyType === 2) {
                    return `$${Number(meal.minPrice) / 100} - $${Number(meal.maxPrice) / 100}`
                } else {
                    return meal.basePrice && `$${Number(meal.basePrice) / 100}`
                }
            }
        },
        methods: {
            checkChangeFun(val) {
                this.$emit('checked', {
                    mealId: this.meal.mealId,
                    checked: typeof val === 'number'
                })
            }
        }
    }

</script>

<style lang="scss" scoped>
    .price-header {
        width: 200px;
    }

    .meal-item {
        background-color: #F5F5FA;
        padding-left: 80px;
    }
</style>
