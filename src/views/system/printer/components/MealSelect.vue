<template>
    <div class="w-100">
        <div class="pb-20 font-weight-bold">餐品</div>
        <div class="line"></div>
        <div class="p-20 bg-FAFAFA mt-24">
            <b-form-checkbox
                v-model="isCheckAll"
                :indeterminate="allIndeterminate"
                @change="checkAllChange"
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
                        @change="(val) => mealCheckChangeFun(val, item)"
                    >
                        <span class="mr-32">{{meal.name}}</span>
                    </b-form-checkbox>
                </div>
            </div>
        </vue-perfect-scrollbar>
    </div>
</template>

<script>
    import {printing_all_meal_list} from '@/api/modules/print'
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
            isCheckAll: {
                get() {
                    return this.allMealIds.length === this.tableChecked.length
                },
                set(val) {
                    this.tableChecked = val ? this.allMealIds : []
                }
            },
            allIndeterminate() {
                const {allMealIds, tableChecked} = this
                return (tableChecked.length !== 0 && tableChecked.length < allMealIds.length)
            },
        },
        watch: {
            tableChecked(newVal, oldVal) {
                //当选中为空时，清除所有的菜单勾选
                if(!newVal.length && newVal.length !== oldVal.length) {
                    console.log("===执行了444")
                    this.tableData = this.tableData.map(item => {
                        item.checked = false
                        return item
                    })
                }
            }
        },
        created() {
            this.printingAllMealList()
        },
        methods: {
            printingAllMealList() {
                printing_all_meal_list(this.merchantDetail.merchantId).then(res => {
                    this.tableData = (res || []).map(item => {
                        item.checked = false
                        if(item.mealList?.length) {
                            //搜集所有的餐品id， 允许重复
                            item.mealList.map(meal => {
                                this.allMealIds.push(meal.id)
                            })
                        }
                        return item
                    })
                })
            },
            checkAllChange(val) {
                console.log("===执行了222")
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
                console.log("===执行了111")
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
            mealCheckChangeFun(val, menu) {
                console.log("=item===", menu)
                //如果所有餐品都选中了，则将菜单勾选
                if(menu.mealList.every(item => this.tableChecked.includes(item.id))) {
                    this.tableData = this.tableData.map(item => {
                        if(item.id === menu.id) {
                            item.checked = true
                        }
                        return item
                    })
                }
                console.log('=====val', val)
            }
        }
    }

</script>

<style>

</style>
