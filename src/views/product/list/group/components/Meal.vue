<template>
    <div class="default-card mt-12 p-40">
        <div class="color333 font-weight-bolder font-medium-4 mb-40">餐品</div>
        <b-row>
            <b-col lg="6" md="12" sm="12">
                <b-table
                    v-show="sortList.length"
                    ref="dragTable"
                    class="border-e6e6e6 w-100"
                    :items="sortList"
                    responsive="lg"
                    :fields="tableColumns"
                    show-empty
                    primary-key="id"
                    no-sort-reset
                    hover
                    :empty-text="$t('tableNoData')"
                >
                    <template #cell(sort)="{item}">
                        <feather-icon icon="ListIcon" size="24" class="cursor-pointer"/>
                    </template>
                    <template #cell(name)="{item}">
                        <b-form-input v-model="item.name" placeholder="输入餐品名称"/>
                    </template>
                    <template #cell(basePrice)="{item}">
                        <b-form-input
                            v-if="item.priceStrategyType === 2 || item.priceStrategyType === 3"
                            disabled
                            v-model="item.priceRange"
                            placeholder=""/>
                        <b-input-group
                            v-else
                            prepend="$"
                            append=""
                            class="input-group-merge"
                        >
                            <b-form-input v-model="item.basePrice" placeholder=""/>
                        </b-input-group>
                    </template>
                    <template #cell(actions)="{item, index}">
                        <div class="ws-noWrp text-right">
                            <b-button v-if="item.id" variant="flat-primary" class="p-0 mr-20" @click="deleteFun">查看
                            </b-button>
                            <b-button variant="flat-primary" class="p-0" @click="deleteFun(item, index)">删除</b-button>
                        </div>
                    </template>
                </b-table>
            </b-col>
        </b-row>
        <b-button
            class="px-40"
            variant="outline-primary"
            @click="addNewMealFun">
            添加新餐品
        </b-button>
        <b-button
            class="px-40 ml-32"
            variant="outline-primary"
            @click="addMealModalFun">
            添加已有餐品
        </b-button>
        <b-button
            v-show="sortList.length"
            class="px-40 ml-32"
            variant="outline-primary"
            @click="copyMealModalFun()">
            复制已有餐品
        </b-button>
        <CopyMealModal
            ref="MealModal"
            :modalTitle="modalTitle"
            @submit="mealModalConfirmFun"
        ></CopyMealModal>
    </div>
</template>

<script>
    import {sortTable} from '@/mixins/sortTable'
    import CopyMealModal from '../../../components/CopyMealModal'

    export default {
        components: {
            CopyMealModal
        },
        props: {
            initData: {
                type: Object,
                default: () => {
                }
            }
        },
        mixins: [sortTable],
        data() {
            this.tableColumns = [
                {key: 'sort', label: ''},
                {key: 'name', label: '餐品'},
                {key: 'basePrice', label: '价格'},
                {key: 'actions', label: '操作'},
            ]
            return {
                sortList: [],
                mealModalType: 'copy',
                //需要移除的餐品id
                removeMealAssIds: []
            }
        },
        computed: {
            modalTitle() {
                return this.mealModalType === 'copy' ? '复制已有餐品' : '添加已有餐品'
            }
        },
        watch: {
            initData(newVal) {
                if (newVal.mealList) {
                    this.sortList = newVal.mealList
                }
            }
        },
        mounted() {
            this.initSort(this.$refs.dragTable)
        },
        methods: {
            resetData() {
                Object.assign(this.$data, this.$options.data())
            },
            deleteFun(item, index) {
                //有mealId代表是删除
                if (item?.assId) {
                    this.removeMealAssIds.push(item.assId)
                }
                this.sortList.splice(index, 1)
            },
            addNewMealFun() {
                this.sortList.push({
                    sort: this.sortList.length,
                    name: '',
                    basePrice: '',
                    isCopy: false
                })
            },
            addMealModalFun() {
                this.mealModalType = 'add'
                this.$refs.MealModal.visible = true
            },
            copyMealModalFun() {
                this.mealModalType = 'copy'
                this.$refs.MealModal.visible = true
            },
            mealModalConfirmFun(val, hideModal) {
                //复制
                if (this.mealModalType === 'copy') {
                    val.map(item => {
                        let sameArr = this.sortList.filter(obj => obj.id === item.id)
                        let count = sameArr.length > 0 ? sameArr.length : ''
                        item.name = `${item.name}copy${count}`
                        item.isCopy = true
                        this.sortList.push(item)
                    })
                    hideModal()
                    return
                }
                let hasObj = val.find(item => {
                    return this.sortList.some(obj => obj.id === item.id)
                })
                //重复餐品
                if (hasObj) {
                    this.$message.error(`餐品 [ ${hasObj.name} ] 已存在`)
                } else {
                    this.sortList = [...this.sortList, ...val.map(item => {
                        //非但规格的显示价格区间
                        if (item.priceStrategyType !== 1) {
                            item.priceRange = `$${Number(item.minPrice) / 100} - $${(item.maxPrice) / 100}`
                        }
                        item.isCopy = false

                        return item
                    })]
                    hideModal()
                }
            }
        }
    }

</script>

<style lang="scss" scoped>

</style>
