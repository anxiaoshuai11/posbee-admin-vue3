<template>
    <div class="meal-item min-h-60 d-flex justify-content-between align-items-center">
        <div class="d-flex align-items-center py-20">
            <b-form-checkbox class="mr-12" :checked="checked" :value="meal.mealId" @change="checkChangeFun">
            </b-form-checkbox>
            <img style="width: 50px" class="mr-20" v-if="meal.image" :src="meal.image" alt="">
            <span>{{ meal.name }}</span>
        </div>
        <div v-if="!canEdit" class="price-header d-flex align-items-center" @click="handleEditPrice">{{ priceText }}</div>
        <div class="price-header d-flex align-items-center" v-if="canEdit && meal.priceStrategyType !== 2"
            style="margin-right: 10px;">
            <b-input-group prepend="$" class="input-group-merge">
                <b-form-input ref="inputs" type="number" v-model="price" @blur="handleSavePrice(meal.mealId)"
                    @mousewheel.native.prevent @DOMMouseScroll.native.prevent />
            </b-input-group>
        </div>
    </div>
</template>

<script>
import { mealSingle_update } from '@/api/modules/product.js'
export default {
    props: {
        meal: {
            type: Object,
            default: () => { }
        },
        tableChecked: {
            type: Array,
            default: () => []
        }
    },
    data() {
        return {
            checked: null,
            price: '',
            canEdit: false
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
            const { meal } = this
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
        },
        // 点击编辑
        handleEditPrice() {
            if(this.meal.priceStrategyType !== 1){
                return
            }
            this.canEdit = true
            this.$nextTick(() => {
                this.$refs.inputs.focus()
            });
        },
        handleSavePrice(id) {
            if(!this.price){
                this.canEdit = false
                return
            }
            let data = { basePrice: parseFloat((this.price * 100).toFixed(10)), id }
            mealSingle_update(data).then(res => {
                this.canEdit = false
                this.$message.success()
                this.$bus.$emit('mealListPriceType')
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
