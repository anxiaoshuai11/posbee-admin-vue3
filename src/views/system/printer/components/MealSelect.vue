<template>
    <div class="w-100">
        <div class="pb-20 font-weight-bold">餐品</div>
        <div class="line"></div>
        <div class="p-20 bg-FAFAFA mt-24">
            <b-form-checkbox
                v-model="isCheckAll"
                :indeterminate="allIndeterminate"
                @change="checkAllChangeFun"
            >全部餐品
            </b-form-checkbox>
        </div>
        <div class="line bg-FAFAFA"></div>
        <vue-perfect-scrollbar :settings="{maxScrollbarLength: 150}" style="height: 60vh">
            <div class="px-40 bg-FAFAFA py-20" v-for="(item, menuIndex) in tableData" :key="menuIndex">
                <b-form-checkbox
                    v-model="item.checked"
                    :indeterminate="setMenuIndeterminate(item.mealList)"
                    @change="(val) => menuCheckedFun(val, item)"
                >{{item.name}}
                </b-form-checkbox>
                <div class="pl-40  d-flex flex-wrap">
                    <b-form-checkbox
                        class="mt-20"
                        v-model="tableChecked"
                        v-for="(meal, mealIndex) in item.mealList"
                        :value="meal.id"
                        :key="mealIndex"
                        @change=" mealCheckChangeFun(item)"
                    >
                        <span class="mr-32">{{meal.name}}</span>
                    </b-form-checkbox>
                </div>
            </div>
        </vue-perfect-scrollbar>
    </div>
</template>

<script>
    import {printing_all_meal_list} from '@/api/modules/printer'
    import {mapState} from 'vuex'

    export default {
        data() {
            return {
                tableData: [],
                tableChecked: [],
                //保存所有餐品的id
                allMealIds: []
            }
        },
        computed: {
            ...mapState('user', ['merchantDetail']),
            ...mapState('printer', ['schemeDetail', 'submitParams']),
            isCheckAll: {
                get() {
                    return this.allMealIds.length === this.tableChecked.length
                },
                set(val) {
                    if(val) {
                        this.tableChecked = val ? this.allMealIds : []
                    }
                }
            },
            allIndeterminate() {
                const {allMealIds, tableChecked} = this
                return Boolean(tableChecked.length !== 0 && tableChecked.length < allMealIds.length)
            },
        },
        watch: {
            tableChecked(newVal, oldVal) {
                //当选中为空时，清除所有的菜单勾选
                if(!newVal.length && newVal.length !== oldVal.length) {
                    this.tableData = this.tableData.map(item => {
                        item.checked = false
                        return item
                    })
                }
                //往提交的params中跟新数据
                let assPrintingDTO = this.submitParams?.assPrintingDTO || {}
                assPrintingDTO.mealIds = this.tableChecked
                this.$store.commit('printer/SUBMIT_PARAMS', {
                    assPrintingDTO
                })
            },
            schemeDetail: {
                handler(newVal) {
                    this.printingAllMealList(newVal.assIds)
                    this.$store.commit('printer/SUBMIT_PARAMS', {
                        assPrintingDTO: {
                            mealIds: newVal.assIds,
                            materialIds: newVal.materialIds
                        }
                    })
                },
                deep: true
            },
        },
        methods: {
            printingAllMealList(assIds) {
                printing_all_meal_list(this.merchantDetail.merchantId).then(res => {
                    let mealList = []
                    this.tableData = (res || []).map(item => {
                        item.checked = false
                        if(item.mealList?.length) {
                            //搜集所有的餐品id， 允许重复
                            item.mealList.map(meal => {
                                mealList.push(meal)
                            })
                        }
                        return item
                    })
                    //根据关联id获取对应的餐品id（数据回填）
                    if(assIds?.length) {
                        let mealIds = []
                        mealList.map(meal => {
                            if(assIds.includes(meal.assId)) {
                                mealIds.push(meal.id)
                            }
                        })
                        this.tableChecked = mealIds
                        this.tableData =  this.tableData.map(menu => {
                            //所有的餐品都被选中的时候，父级默认勾选
                            menu.checked = menu.mealList.every(meal => mealIds.includes(meal.id))
                            return menu
                        })
                    }

                    this.allMealIds = mealList.map(item => item.id)
                })
            },
            checkAllChangeFun(val) {
                if(val) {
                    this.tableData = this.tableData.map(item => {
                        //菜单地下有餐品的才勾选
                        if(item.mealList?.length) {
                            item.checked = true
                        }
                        return item
                    })
                }else {
                    this.tableChecked = []
                }
            },
            menuCheckedFun(val, obj) {
                if(val) {
                    obj.mealList.map(item => {
                        //tableChecked中是否已经有该id,没有的话就push
                        if(!this.tableChecked.includes(item.id)) {
                            this.tableChecked.push(item.id)
                        }
                    })
                }else {
                    obj.mealList.map(item => {
                        //删除该菜单下的餐品id
                        this.tableChecked = this.tableChecked.filter(mealId => mealId !== item.id)
                    })
                }
            },
            setMenuIndeterminate(mealList) {
                //判度是否全部选中
                if(mealList.every(item => this.tableChecked.includes(item.id))){
                    return false
                }
                //菜单的半选中状态
                return mealList.some(item => this.tableChecked.includes(item.id))
            },
            //餐品选中改变的事件
            mealCheckChangeFun(menu) {
                //如果所有餐品都选中了，则将菜单勾选
                this.tableData = this.tableData.map(item => {
                    if(item.id === menu.id) {
                        item.checked = item.mealList.every(meal => this.tableChecked.includes(meal.id))
                    }
                    return item
                })
            }
        }
    }

</script>

<style>

</style>
