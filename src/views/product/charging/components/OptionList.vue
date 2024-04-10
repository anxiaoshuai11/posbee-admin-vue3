<template>
    <div class="groups">
        <div
            :class="active === null && 'active-group-item'"
            class="groups-item w-100 cursor-pointer d-flex align-items-center justify-content-between"
            @click="onClick()"
        >
            <div style="font-weight: bold">
                {{ $t('allCategories') }}
                <span v-if="isCountTotal">({{totalText}})</span>
            </div>
        </div>
        <vue-perfect-scrollbar id="group-body">
            <div v-if="isCount">
                <MultiLevelCategoryGrid
                    v-for="(item, index) in countList"
                    :key="item.menuId"
                    :menuId="active"
                    :groupedItems="item"
                    :is-count="isCount"
                    @click="onClick"
                    @change="onChange(arguments, index)"
                ></MultiLevelCategoryGrid>
            </div>
            <div v-else>
                <MultiLevelCategoryGrid
                    v-for="(item, index) in list"
                    :key="item.menuId"
                    :menuId="active"
                    :groupedItems="item"
                    :is-count="isCount"
                    @click="onClick"
                    @change="onChange(arguments, index)"
                ></MultiLevelCategoryGrid>
            </div>
        </vue-perfect-scrollbar>
    </div>
</template>
<script>
import MultiLevelCategoryGrid from '@/views/product/charging/components/MultiLevelCategoryGrid.vue'

export default {
    name: 'OptionList',
    components: { MultiLevelCategoryGrid },
    props: {
        list: {
            type: Array,
            default: () => [],
        },
        checkedItems: {
            type: Array,
            default: () => [],
        },
        isCount: {
            type: Boolean,
            default: false,
        },
        // 是否计算选择总数
        isCountTotal: {
            type: Boolean,
            default: false
        }
    },
    data() {
        return {
            active: null,
            countList: [],
        }
    },
    computed: {
        // 餐品总数
        total() {
            return this.countList.reduce((acc,current)=>acc + current.mealNum,0)
        },
        // 已选择的餐品总数
        checkTotal() {
            return this.countList.reduce((acc,current)=>acc + current.checkNum,0)
        },
        // 显示的选择数量文本
        totalText() {
            if (this.checkTotal>0) {
                return `${this.checkTotal}/${this.total}`
            }
            return this.total
        }
    },
    watch: {
        checkedItems: {
            handler(newVal) {
                if (!this.isCount) return
                this.countList = this.list.map((item) => {
                    if (this.isChild(item)) {
                        item.childMenuList = item.childMenuList.map((val) => ({
                            ...val,
                            checkNum: newVal.filter((fin) => fin.menuId === val.menuId).length,
                        }))
                        item.checkNum = item.childMenuList.reduce((a, b) => a + b.checkNum, 0)
                    } else {
                        this.$set(item, 'checkNum', newVal.filter((val) => val.menuId === item.menuId).length)
                    }
                    return item
                })
            },
            deep: true,
        },
    },
    methods: {
        onClick(menuId = null) {
            this.active = menuId
            this.$emit('click', menuId)
        },
        onChange([check, item, child], index) {
            this.$emit('change', check, item, index, child)
        },
        isChild(obj) {
            return obj.hasOwnProperty('childMenuList') && obj.childMenuList.length > 0
        }
    },
}
</script>
<style scoped lang="scss">
.groups {
    width: 200px;
    display: flex;
    height: 375px;
    flex-flow: column;
    border-right: 1px solid #e6e6e6;

    .active-group-item {
        background-color: #6a59fc2f;
    }

    &-item {
        width: calc(100% - 12px);
        height: 48px;
        padding: 16px 12px;
        border-bottom: 1px solid #e6e6e6;
    }
}
</style>
