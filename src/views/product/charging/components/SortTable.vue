<template>
    <b-row>
        <b-col lg="8" md="12" sm="12">
            <b-table
                ref="dragTable"
                class="border-e6e6e6 w-100"
                :items="sortList"
                responsive
                sticky-header
                no-border-collapse
                :fields="tableColumns"
                show-empty
                primary-key="id"
                no-sort-reset
                hover
                :empty-text="$t('tableNoData')"
            >
                <template #cell(sort)="{ item }">
                    <feather-icon icon="ListIcon" size="24" class="cursor-pointer" />
                </template>
                <template #cell(name)="{ item }">
                    {{ item.name }}
                </template>
                <template #cell(paths)="{ item }">
                    {{ handlePaths(item.paths) }}
                </template>
                <template #cell(mealSpecificationList)="{ item }">
                    {{ handleSpecification(item.mealSpecificationList) }}
                </template>
                <template #cell(price)="{ item }">
                    <!--多规格-->
                    <span>{{ handlePrice(item.mealSpecificationList) }}</span>
                </template>
                <template #cell(actions)="{ item, index }">
                    <div class="ws-noWrp">
                        <b-button variant="flat-primary" class="p-0 ml-20" @click="deleteFun(item, index)">
                            {{ $t('delete') }}
                        </b-button>
                    </div>
                </template>
            </b-table>
        </b-col>
    </b-row>
</template>
<script>
import { findMinMaxByKey } from '@/utils/tools'
import { sortTable } from '@/mixins/sortTable'

export default {
    name: 'SortTable',
    props: {
        tableData: {
            type: Array,
            default: () => [],
        },
        tableColumns: {
            type: Array,
            default: () => [],
        },
        priceKey: {
            type: String,
            default: 'price',
        },
    },
    mixins: [sortTable],
    data() {
        return {
            sortList: [],
        }
    },
    watch: {
        tableData: {
            handler(newVal) {
                this.sortList = newVal
            },
            deep: true,
        },
    },
    mounted() {
        this.initSort(this.$refs.dragTable)
    },
    methods: {
        deleteFun(val, index) {
            this.$emit('delete', val, index)
        },
        // 处理所属分类
        handlePaths(paths) {
            if (!paths) {
                return ''
            }
            // 移除第一个固定的菜单，从分组开始显示
            return paths[0].slice(1).join('/')
        },
        // 处理规格名称
        handleSpecification(arr) {
            let specification = arr.map((spec) => spec.name).join(',')

            // if (arr.length > 1) {
            //     // 如果有多个规格，则找出最小值和最大值的价格
            //     const result = findMinMaxByKey(arr, this.priceKey)
            //     specification = `${result.min.name} ~ ${result.max.name}`
            // }

            return specification
        },
        // 处理价格
        handlePrice(arr) {
            // 如果只有一个规格，则直接使用单个规格的价格
            let price = arr.map((item) => `$${Number(item[this.priceKey]) / 100}`).join('')

            if (arr.length > 1) {
                // 如果有多个规格，则找出最小值和最大值的价格
                const result = findMinMaxByKey(arr, this.priceKey)
                price = `$${Number(result.min[this.priceKey]) / 100}起`
            }

            return price
        },
    },
}
</script>
<style scoped lang="scss"></style>
