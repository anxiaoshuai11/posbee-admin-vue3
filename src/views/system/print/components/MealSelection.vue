<template>
    <b-row>
        <b-col>
            <div class="py-20">餐品</div>
            <div class="line"></div>
            <vue-perfect-scrollbar
                :settings="{maxScrollbarLength: 150}"
                style="height: 60vh;"
            >
                <div class="mt-24 bg-FAFAFA" v-show="tableData.length">
                    <div class="p-20">
                        <b-form-checkbox
                            v-model="isCheckAll"
                            :indeterminate="indeterminate"
                        >全部餐品
                        </b-form-checkbox>
                    </div>
                    <div class="line"></div>
                    <div v-for="(item, rowIndex) in tableData" :key="rowIndex">
                        <div class="py-20">
                            <div class="px-40">
                                <b-form-checkbox
                                    v-model="item.menuChecked"
                                    :indeterminate="setIndeterminateFun(item)"
                                    @change="(val) => checkMenuChange(val, rowIndex)"
                                >{{item.name}}
                                </b-form-checkbox>
                            </div>
                            <div class="d-flex flex-wrap px-40" v-if="item.mealList.length">
                                <div class="ml-40 mt-20" v-for="(meal, mIndex) in item.mealList" :key="mIndex">
                                    <b-form-checkbox
                                        v-model="item.mealChecked"
                                        :value="meal.id"
                                    >{{meal.name}}
                                    </b-form-checkbox>
                                </div>
                            </div>
                        </div>
                        <div class="line"></div>
                    </div>
                </div>
            </vue-perfect-scrollbar>
        </b-col>
    </b-row>
</template>

<script>
    /*餐品选择*/
    import {mapState} from 'vuex'
    import {printing_all_meal_list} from '@/api/modules/print'

    export default {
        data() {
            return {
                tableData: [],
                //所有的餐品id数组
                allMealIds: []
            }
        },
        computed: {
            ...mapState('user', ['merchantDetail']),
            isCheckAll: {
                get() {
                    const {allMealIds} = this
                    let mealCheckIds = this.getMealCheckIds(this.tableData)
                    return mealCheckIds.length === allMealIds.length
                },
                set(val) {
                    this.tableData.map((item, index) => {
                        this.checkMenuChange(val, index)
                        return item
                    })
                }
            },
            indeterminate() {
                const {allMealIds} = this
                let checkedIds = this.getMealCheckIds(this.tableData)
                return (checkedIds.length > 0 && checkedIds.length < allMealIds.length)
            }
        },
        created() {
            this.printingAllMealList()
        },
        methods: {
            printingAllMealList() {
                printing_all_meal_list(this.merchantDetail.merchantId).then(res => {
                    this.tableData = (res || []).map(item => {
                        item.mealChecked = []
                        item.menuChecked = false
                        return item
                    })
                    this.allMealIds = this.getAllMealIds(res)
                })
            },
            checkMenuChange(val, rowIndex) {
                let obj = this.tableData[rowIndex]
                obj.menuChecked = val
                if(val) {
                    obj.mealChecked = obj.mealList.map(item => {
                        return item.id
                    })
                }else {
                    obj.mealChecked = []
                }
                this.$set(this.tableData, rowIndex, obj)
            },
            //设置菜单半勾选状态
            setIndeterminateFun(item) {
                const {mealChecked, mealList} = item
                return (mealChecked.length > 0 && mealChecked.length < mealList.length)
            },
            //获取所有的餐品id
            getAllMealIds(list) {
                let ids = []
                list.map(item => {
                    if(item.mealList?.length) {
                        ids = [...ids, ...item.mealList.map(meal => {
                            return meal.id
                        })]
                    }
                })
                return ids
            },
            //获取选中的餐品id
            getMealCheckIds(list) {
                let ids = []
                list.map(item => {
                    if(item.mealChecked?.length) {
                        ids = [...ids, ...item.mealChecked]
                    }
                })
                return ids
            }
        }
    }

</script>

<style lang="scss" scoped>

</style>
