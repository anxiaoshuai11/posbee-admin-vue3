<template>
    <div class="default-card mt-12 p-40">
        <div class="color333 font-weight-bolder font-medium-4 mb-40">{{$t('meal')}}</div>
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
                        <b-form-input v-model="item.name" :placeholder="$t('placeholder.inputMealName')"/>
                    </template>
                    <template #cell(basePrice)="{item}">
                        <b-form-input
                            v-if="item.priceStrategyType === 2"
                            disabled
                            v-model="item.priceRange"
                            placeholder=""/>
                        <b-input-group
                            v-else
                            prepend="$"
                            append=""
                            class="input-group-merge"
                        >
                            <b-form-input
                                type="number"
                                v-model="item.basePrice"
                                @keydown="(event) => keyDownFun(event, item.basePrice)"
                                placeholder=""/>
                        </b-input-group>
                    </template>
                    <template #cell(actions)="{item, index}">
                        <div class="ws-noWrp text-right">
                            <b-button v-if="item.mealId" variant="flat-primary" class="p-0 mr-20" @click="toDetailPageFun(item)">{{$t('view')}}</b-button>
                            <b-button variant="flat-primary" class="p-0" @click="deleteFun(item, index)">{{$t('delete')}}</b-button>
                        </div>
                    </template>
                </b-table>
            </b-col>
        </b-row>
        <b-button
            class="px-40"
            variant="outline-primary"
            @click="addNewMealFun">
            {{ $t('addNewItem') }}
        </b-button>
        <b-button
            class="px-40 ml-32"
            variant="outline-primary"
            @click="addMealModalFun">
            {{ $t('addExistItem') }}
        </b-button>
        <b-button
            v-show="sortList.length"
            class="px-40 ml-32"
            variant="outline-primary"
            @click="copyMealModalFun()">
            {{ $t('copyExistItem') }}
        </b-button>
        <CopyMealModal
            ref="MealModal"
            :showSort="false"
            :defaultSelected="defaultSelected"
            :defaultMealArr="sortList"
            :modalTitle="modalTitle"
            @deleteChange="deleteChangeFun"
            @submit="mealModalConfirmFun"
        ></CopyMealModal>
    </div>
</template>

<script>
    import {sortTable} from '@/mixins/sortTable'
    import CopyMealModal from '../../../components/CopyMealModal'
    import {positiveIntegerFractionalPart} from '@/utils/validators'
    import i18n from '@/libs/i18n'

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
                {key: 'name', label: i18n.t('meal')},
                {key: 'basePrice', label: i18n.t('cost')},
                {key: 'actions', label: i18n.t('actions')},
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
                return this.mealModalType === 'copy' ? this.$t('copyExistItem') : this.$t('addExistItem')
            },
            defaultSelected() {
                if(this.mealModalType === 'copy') {
                    return []
                }else {
                    //mealId
                    let list = this.sortList.filter(item => item?.mealId)
                    return list.map(item => {
                        return item.mealId
                    })
                }
            }
        },
        watch: {
            initData(newVal) {
                if (newVal.mealList) {
                    this.sortList = newVal.mealList.map(item => {
                        item.maxPrice = Number(item.maxPrice) / 100
                        item.minPrice = Number(item.minPrice) / 100
                        item.basePrice = Number(item.basePrice) / 100
                        //非单规格的显示价格区间
                        if (item.priceStrategyType !== 1) {
                            item.priceRange = `$${item.minPrice} - $${item.maxPrice}`
                        }
                        return item
                    })
                    console.log('initData============');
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
                //有assId代表是删除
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
            mealModalConfirmFun(val, {hideModal}) {
                const {sortList} = this
                //复制
                if (this.mealModalType === 'copy') {
                    val.map(meal => {
                        meal.basePrice = Number(meal.basePrice) / 100
                        //非但规格的显示价格区间
                        if (meal.priceStrategyType !== 1 && !meal.assId) {
                            meal.priceRange = `$${Number(meal.minPrice) / 100} - $${(meal.maxPrice) / 100}`
                        }
                        let sameArr = this.sortList.filter(obj => obj.mealId === meal.mealId)
                        let count = sameArr.length > 0 ? sameArr.length : ''
                        this.sortList.push({
                            ...meal,
                            name: `${meal.name}copy${count}`,
                            isCopy: true
                        })
                    })
                }else {
                    console.log('勾选的数据==', val, sortList);
                    //添加已有餐品
                    val.map((meal, index) => {
                        //判断table列表中是否已经存在，不存在则添加
                        if(!sortList.some(item => meal.mealId === item.mealId)) {
                            val[index].basePrice = Number(val[index].basePrice) / 100
                        //     //非单规格的显示价格区间
                        //     if (meal.priceStrategyType !== 1 && !meal.assId) {
                        //         meal.priceRange = `$${Number(meal.minPrice) / 100} - $${(meal.maxPrice) / 100}`
                        //     }
                        //     meal.isCopy = false
                            this.sortList.push(meal)
                            console.log('111111111111', !sortList.some(item => meal.mealId === item.mealId));
                           
                        }
                        console.log(!sortList.some(item => meal.mealId === item.mealId), '==这条不存在');

                    })
                }
                hideModal()
            },
            deleteChangeFun(val, delData) {
                //如果是复制，以下代码不执行
                if(this.mealModalType === 'copy'){
                    return
                }
                val.map(item => {
                    this.removeMealAssIds.push(item.assId)
                })
                //拿到所有的删除列表
                let list = JSON.parse(JSON.stringify(this.sortList))
                delData.map(del => {
                    list = list.filter(item => {
                        return !del.mealId === item.mealId
                    })
                })
                this.sortList = list
            },
            keyDownFun(event, val) {
                positiveIntegerFractionalPart(event, val)
            },
            toDetailPageFun(val) {
                this.$bus.$emit('confirmModal', {
                    visible: true,
                    content: `${this.$t('leavePageSure')}`,
                    confirmCallback: ({hideModal}) => {
                        hideModal()
                        this.$store.commit('groupList/SET_ACTION_POPUP', {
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

<style lang="scss" scoped>

</style>
