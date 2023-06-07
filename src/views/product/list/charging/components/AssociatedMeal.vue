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
                {key: 'priceText', label: '价格'},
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
                console.log("=deleteList===", this.deleteList)
                return[
                    ...this.deleteList,
                    ...this.sortList
                ]
            }
        },
        watch: {
            initData(newVal) {
                this.sortList = newVal.mealList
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
            addMealConfirmFun(val, hideModal) {
                this.sortList = val.map((item, sort) => {
                    let arr = []
                    item.minPrice && arr.push(`$${item.minPrice}`)
                    item.maxPrice && arr.push(`$${item.maxPrice}`)

                    return {
                        sort,
                        assId: item.assId,
                        mealId: item.mealId,
                        name: item.name,
                        isDelete: 0,
                        minPrice: item.minPrice,
                        maxPrice: item.maxPrice,
                        priceText: arr.join(' - ')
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
