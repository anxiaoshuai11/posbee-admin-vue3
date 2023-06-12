<template>
    <div class="default-card p-40 mt-12">
        <div class="color333 font-weight-bolder font-medium-4 mb-40">关联餐品</div>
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
                        <b-form-input v-model="item.name" placeholder="必填，菜单分组名称"/>
                    </template>
                    <template #cell(price)="{item}">
                        <!--多规格-->
                        <span v-if="item.priceStrategyType === 2">{{`$${Number(item.minPrice) / 100} - $${Number(item.maxPrice) / 100}`}}</span>
                        <span v-else>{{`$${item.basePrice}`}}</span>
                    </template>
                    <template #cell(actions)="{item, index}">
                        <div class="ws-noWrp">
                            <b-button variant="flat-primary" class="p-0 ml-20" @click="toDetailFun(item)">查看</b-button>
                            <b-button variant="flat-primary" class="p-0 ml-20" @click="deleteFun(item, index)">删除</b-button>
                        </div>
                    </template>
                </b-table>
            </b-col>
        </b-row>
        <b-button
            class="px-40"
            variant="outline-primary"
            @click="$refs.CopyMealModal.visible = true">
            关联餐品
        </b-button>
        <CopyMealModal
            ref="CopyMealModal"
            :defaultMealArr="sortList"
            modalTitle="关联餐品"
            :defaultSelected="defaultSelected"
            @deleteChange="deleteListChangeFun"
            @submit="addMealConfirmFun">
        </CopyMealModal>
    </div>
</template>

<script>
    import {sortTable} from '@/mixins/sortTable'
    import CopyMealModal from '../../../components/CopyMealModal'
    import {mapState} from 'vuex'

    export default {
        components: {
            CopyMealModal
        },
        props: {
            initData: {
                type: Object,
                default: () => {}
            }
        },
        mixins: [sortTable],
        data() {
            this.tableColumns = [
                {key: 'sort', label: ''},
                {key: 'name', label: '餐品'},
                {key: 'price', label: '价格'},
                {key: 'actions', label: '操作'},
            ]
            return {
                sortList: [],
                //删除的餐品
                deleteList: []
            }
        },
        computed: {
            ...mapState('chargingList', ['actionPopup']),
            //添加餐品弹窗的默认选中数组
            defaultSelected() {
                return this.sortList.map(item => {
                    return item.mealId
                })
            },
            mealList() {
                let list = this.sortList.filter(item => {
                    return item.name
                })
                return[
                    ...this.deleteList,
                    ...list.map((item, sort) => {
                        return {
                            ...item,
                            minPrice:  Number(item.minPrice) * 100,
                            maxPrice: Number(item.maxPrice) * 100,
                            basePrice:  Number(item.basePrice) * 100,
                            sort,
                            isDelete: 0
                        }
                    })
                ]
            }
        },
        watch: {
            initData(newVal) {
                if(newVal.mealList?.length) {
                    this.sortList = newVal.mealList?.map(item => {
                        item.maxPrice = Number(item.maxPrice) / 100
                        item.minPrice = Number(item.minPrice) / 100
                        item.basePrice = Number(item.basePrice) / 100
                        //非单规格的显示价格区间
                        if (item.priceStrategyType !== 1) {
                            item.priceRange = `$${item.minPrice} - $${item.maxPrice}`
                        }
                        return item
                    })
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
            deleteFun(val, index) {
                const {actionPopup} = this
                //是编辑并且已经关联了
                if(actionPopup.id && val.assId) {
                    this.deleteList.push({
                        ...val,
                        isDelete: 1
                    })
                }
                this.sortList.splice(index, 1)
            },
            addMealConfirmFun(val, {hideModal}) {
                this.sortList = val.map((item, sort) => {
                    item.basePrice = Number(item.basePrice) / 100
                    //非但规格的显示价格区间
                    if (item.priceStrategyType !== 1 && !item.assId) {
                        item.priceRange = `$${Number(item.minPrice) / 100} - $${(item.maxPrice) / 100}`
                    }
                    return {
                        ...item,
                        sort,
                        isDelete: 0,
                    }
                })
                hideModal()
            },
            deleteListChangeFun(val) {
                const {deleteList} = this
                val.map(item => {
                    if(!deleteList.some(del => del.mealId === item.mealId)){
                        this.deleteList.push({
                            ...item,
                            isDelete: 1
                        })
                    }
                })
            },
            toDetailFun(val) {
                this.$bus.$emit('confirmModal', {
                    visible: true,
                    content: '确认是否要离开该界面',
                    confirmCallback: ({hideModal}) => {
                        hideModal()
                        this.$store.commit('chargingList/SET_ACTION_POPUP', {
                            visible: false
                        })
                        this.$store.commit('mealList/SET_ACTION_POPUP', {
                            visible: true,
                            id: val.mealId
                        })
                    }
                })
            }
        }
    }

</script>

<style>

</style>
