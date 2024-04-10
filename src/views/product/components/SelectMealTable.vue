<template>
    <div class="meal">
        <div class="meal-title d-flex align-items-center justify-content-between">
            <div class="meal-name d-flex">
                <b-form-checkbox :checked="tableChecked" :indeterminate="tableInd" @change="tableCheckChangeFun" />
                <span style="margin-left: 16px">{{$t('mealName')}}</span>
            </div>
            <div class="meal-cost d-flex">
                {{$t('cost')}}
            </div>
            <div class="meal-cost d-flex">
                {{$t('menuOrGroupMembership')}}
            </div>
        </div>
        <vue-perfect-scrollbar id="meal-body">
            <div v-for="(item, index) in dataSource" :key="index">
                <div :class="index===dataSource.length-1 && 'meal-last-item'" class="meal-item d-flex align-items-center justify-content-between">
                    <div class="d-flex meal-name">
                        <b-form-checkbox v-model="checked" :value="item.mealId" @change="(val)=>mealCheckChangeFun(val)" />
                        <el-tooltip effect="dark" :content="item.name" placement="top">
                            <div style="margin-left: 16px" class="text">{{item.name}}</div>
                        </el-tooltip>

                    </div>
                    <div class="meal-cost">
                        {{ setPrice(item.mealSpecificationList)}}
                    </div>
                    <div class="meal-cost">
                        <el-tooltip effect="dark" :content="setPath(item.paths[0])" placement="top">
                            <div class="text">{{ setPath(item.paths[0]) }}</div>
                        </el-tooltip>

                    </div>
                </div>
            </div>
        </vue-perfect-scrollbar>
    </div>
</template>

<script>
import { checkChange } from '@/utils/tools'

export default {
    props: {
        dataSource: {
            type: Array,
            default: []
        },
        checked: Array
    },
    data() {
        return {
            tableChecks: [],
            tableChecked: false,
            tableInd: false
        };
    },
    watch: {
        dataSource: {
            handler(newVal) {
                const checks = []
                newVal.forEach((meal) => {
                    checks.push(meal.mealId)
                });
                this.tableChecks = checks
            },
            immediate: true,
            deep: true
        },
        checked(newVal) {
            const result = checkChange(newVal, this.tableChecks)
            this.tableChecked = result.checked
            this.tableInd = result.indeterminate
        },
        tableChecks(newVal) {
            const result = checkChange(this.checked, newVal)
            this.tableChecked = result.checked
            this.tableInd = result.indeterminate
        }
    },
    methods: {
        //餐品选中改变的事件
        mealCheckChangeFun(val) {
            this.$emit('updateChecked', val)
        },
        //表头选中改变的事件
        tableCheckChangeFun(val) {
            this.tableChecked = val;
            this.tableInd = false;
            let resultChecked = []
            if (val) {
                resultChecked = Array.from(
                    new Set([...this.checked, ...this.tableChecks])
                );
            } else {
                resultChecked = this.checked.filter(
                    (id) => !this.tableChecks.includes(id)
                );
            }
            this.$emit('updateChecked', resultChecked)
        },
        //规格名称
        setSpecification(list) {
            let specification = '--'
            if (list.length > 1) {
                specification = list[0]?.name + '~' + list[list.length - 1]?.name
            } else if (list.length === 1) {
                specification = list[0]?.name
            }
            return specification
        },
        //价格
        setPrice(list) {
            if (!list.length) {
                return '--'
            }
            let price = ''
            // 初始化最低价和最高价
            let minPrice = list[0].price;
            let maxPrice = list[0].price;
            // 遍历数组更新最低价和最高价
            list.forEach(item => {
                if (item.price < minPrice) {
                    minPrice = item.price;
                }
                if (item.price > maxPrice) {
                    maxPrice = item.price;
                }
            });
            if (minPrice === maxPrice) {
                price = `$${Number(minPrice) / 100}`
            } else {
                price = `$${this.langReplace(this.$t('priceStartingFrom'), [Number(minPrice) / 100])}`
            }
            return price
        },
        //所属菜单/分组
        setPath(arr) {
            return arr?.join('/')
        }
    }
};
</script>

<style lang="scss" scoped>
.meal {
    width: calc(100% - 200px);
    height: 375px;
    display: flex;
    flex-flow: column;

    &-title {
        flex-shrink: 0;
        width: 100%;
        height: 53px;
        background-color: #f3f2f7;
        padding: 0 20px;
        color: #6c6c6c;
        font-weight: 600;
    }

    &-name {
        width: 280px;
        text-align: start;
    }

    &-cost {
        width: 150px;
        text-align: start;
    }

    &-td {
        width: 180px;
        text-align: start;
    }

    &-item {
        width: 100%;
        min-height: 48px;
        padding: 0 20px;
        border-bottom: 1px solid #e6e6e6;
    }

    &-last-item {
        border-bottom: none;
    }
    .text {
        width: 130px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        cursor: pointer;
    }
}
</style>
