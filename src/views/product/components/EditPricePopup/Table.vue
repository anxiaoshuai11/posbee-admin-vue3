<template>
    <section>
        <!--table-->
        <div class="table-header mt-40 d-flex align-items-center justify-content-between px-20">
            <div class="check-header d-flex align-items-center">
                <b-form-checkbox v-model="isCheckAll" @change="checkAllChange">
                    <span class="color999">{{ $t('allSelected') }}</span>
                </b-form-checkbox>
            </div>
            <div class="color999 price-header">{{$t('cost')}}</div>
        </div>
        <vue-perfect-scrollbar
            :settings="{maxScrollbarLength: 150}"
            class="tableScrollWrp"
        >
            <div v-for="(zero, zi) in tableData" :key="zi" class="px-20">
                <GroupItem
                    class="user-select-none"
                    :group="zero"
                    :tableChecked="tableChecked"
                    @toggle="zero.contraction = !zero.contraction"
                    @checkGroup="checkGroupFun"
                ></GroupItem>

                <template v-if="zero.contraction">
                    <!--一级-->
                    <div v-for="(one, oi) in zero.childMenuList" :key="oi">
                        <GroupItem
                            :group="one"
                            class="ml-40 user-select-none"
                            :tableChecked="tableChecked"
                            @checkGroup="checkGroupFun"
                            @toggle="one.contraction = !one.contraction"
                        ></GroupItem>

                        <template v-if="one.contraction">
                            <div v-for="(meal, mei) in one.mealList" :key="mei + '1'">
                                <MealItem
                                    :meal="meal"
                                    :tableChecked="tableChecked"
                                    @checked="mealCheckFun">
                                </MealItem>
                            </div>
                            <!--二级-->
                            <div v-for="(two, ti) in one.childMenuList" :key="ti">
                                <GroupItem
                                    :group="two"
                                    class="pl-80 user-select-none"
                                    :tableChecked="tableChecked"
                                    @checkGroup="checkGroupFun"
                                    @toggle="two.contraction = !two.contraction">
                                </GroupItem>

                                <template v-if="two.contraction">
                                    <div v-for="(meal, mei) in two.mealList" :key="mei + '2'">
                                        <MealItem
                                            :meal="meal"
                                            class="pl-120"
                                            :tableChecked="tableChecked"
                                            @checked="mealCheckFun">
                                        </MealItem>
                                    </div>
                                    <!--三级-->
                                    <div v-for="(three, ei) in two.childMenuList" :key="ei">
                                        <GroupItem
                                            :group="three"
                                            class="pl-120 user-select-none"
                                            :tableChecked="tableChecked"
                                            @checkGroup="checkGroupFun"
                                            @toggle="three.contraction = !three.contraction">
                                        </GroupItem>

                                        <template v-if="three.contraction">
                                            <div v-for="(meal, mei) in three.mealList" :key="mei + '3'">
                                                <MealItem
                                                    :meal="meal"
                                                    class="pl-160"
                                                    :tableChecked="tableChecked"
                                                    @checked="mealCheckFun">
                                                </MealItem>
                                            </div>
                                        </template>
                                    </div>
                                </template>
                            </div>
                        </template>
                    </div>
                </template>
            </div>
        </vue-perfect-scrollbar>
    </section>
</template>

<script>
    import MealItem from './MealItem'
    import GroupItem from './GroupItem'

    export default {
        components: {
            MealItem,
            GroupItem,
        },
        props: {
            tableData: {
                type: Array,
                default: () => []
            },
            //所有的餐品id数组
            allTableMealIds: {
                type: Array,
                default: () => []
            }
        },
        data() {
            return {
                //选中的餐品id
                tableChecked: []
            }
        },
        computed: {
            isCheckAll: {
                get() {
                    const {allTableMealIds, tableChecked} = this
                    return allTableMealIds.length && tableChecked.length === allTableMealIds?.length
                },
                set(val) {
                    if (val) {
                        this.tableChecked = this.allTableMealIds
                    }
                }
            }
        },
        watch: {
            tableChecked(newVal) {
                this.$emit('checkChange', newVal)
            }
        },
        methods: {
            initTable() {
                Object.assign(this.$data, this.$options.data())
            },
            checkAllChange(val) {
                //取消全选的时候清除tableChecked
                if (!val) {
                    this.tableChecked = []
                }
            },
            //勾选餐品
            mealCheckFun(val) {
                if (val.checked) {
                    this.tableChecked.push(val.mealId)
                } else {
                    this.tableChecked = this.tableChecked.filter(id => id !== val.mealId)
                }
            },
            checkGroupFun(val) {
                this.findGroup(this.tableData, val.groupId, val.checked)
            },
            findGroup(arr, groupId, checked) {
                arr.map(item => {
                    if (item.id === groupId) {
                        item.mealList?.map(meal => {
                            //勾选
                            if (checked) {
                                this.tableChecked.push(meal.mealId)
                            } else {
                                //取消勾选
                                this.tableChecked = this.tableChecked.filter(id => id !== meal.mealId)
                            }
                        })
                        if (item.childMenuList?.length) {
                            this.getMealId(item.childMenuList, checked)
                        }
                    } else {
                        if (item.childMenuList?.length) {
                            this.findGroup(item.childMenuList, groupId, checked)
                        }
                    }
                })
            },
            getMealId(arr, checked) {
                arr.map(item => {
                    if (item.mealList?.length) {
                        item.mealList.map(meal => {
                            //勾选
                            if (checked) {
                                this.tableChecked.push(meal.mealId)
                            } else {
                                //取消勾选
                                this.tableChecked = this.tableChecked.filter(id => id !== meal.mealId)
                            }
                        })
                    }
                    if (item.childMenuList?.length) {
                        this.getMealId(item.childMenuList, checked)
                    }
                })
            }
        }
    }

</script>

<style lang="scss" scoped>
    .table-header {
        width: 100%;
        background-color: #F5F5FA;
    }

    .check-header {
        min-width: 150px;
    }

    .price-header {
        width: 200px;
    }

    .tableScrollWrp {
        height: 56vh;
    }

    .min-h-60 {
        min-height: 60px;
    }

    .pl-80 {
        padding-left: 80px;
    }

    .pl-120 {
        padding-left: 120px;
    }

    .pl-160 {
        padding-left: 160px;
    }
</style>
