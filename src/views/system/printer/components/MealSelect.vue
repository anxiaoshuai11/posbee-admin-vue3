<template>
    <div class="w-100">
        <div class="pb-20 font-weight-bold">{{$t('meal')}}</div>
        <div class="line"></div>
        <div class="p-20 bg-FAFAFA mt-24">
            <b-form-checkbox
                v-model="isCheckAll"
                :indeterminate="allIndeterminate"
                @change="checkAllChangeFun"
            >{{$t('allMeals')}}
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
                        :value="meal.assId"
                        :key="mealIndex"
                        @change="mealCheckChangeFun(meal, item)"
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
                //数据回填时默认选中的餐品
                defaultMealCheckedList: [],
                //所有的餐品
                allMealList: [],
                //继承父级的餐品
                printerExtendEnableMealList: [],
            }
        },
        computed: {
            ...mapState('user', ['merchantDetail']),
            ...mapState('printer', ['schemeDetail', 'submitParams']),
            isCheckAll: {
                get() {
                    return this.allAssIds.length === this.tableChecked.length
                },
                set(val) {
                    if(val) {
                        this.tableChecked = val ? this.allAssIds : []
                    }
                }
            },
            allIndeterminate() {
                const {allAssIds, tableChecked} = this
                return Boolean(tableChecked.length !== 0 && tableChecked.length < allAssIds.length)
            },
            //所有的assId
            allAssIds() {
                return this.allMealList.map(item => item.assId)
            },
            defaultMealAssIds() {
                return this.defaultMealCheckedList.map(item => {
                    return item.assId
                })
            },
        },
        watch: {
            tableChecked(newVal, oldVal) {
                let mealAddList = []
                let mealRemoveList = []
                newVal.map(assId => {
                    if(!this.defaultMealAssIds.includes(assId)) {
                        let obj = this.allMealList.find(item => item.assId === assId)
                        if(obj) {
                            mealAddList.push(obj)
                        }
                    }
                })
                //对回填的数据进行操作
                this.defaultMealAssIds.map(assId => {
                    if(!newVal.includes(assId)) {
                        let obj = this.allMealList.find(item => item.assId === assId)
                        if(obj) {
                            mealRemoveList.push(obj)
                        }
                    }
                })
                let printerExtendEnableMealList = [
                    ...mealAddList,
                    ...mealRemoveList
                ]
                //继承父级的餐品
                this.printerExtendEnableMealList = printerExtendEnableMealList.filter(item => {
                    return item.printerExtendEnable === 1
                })
                let mealAddIds = mealAddList.map(item => {
                    return item.id
                })
                let mealRemoveIds = mealRemoveList.map(item => {
                    return item.id
                })

                //当选中为空时，清除所有的菜单勾选
                if(!newVal.length && newVal.length !== oldVal.length) {
                    this.tableData = this.tableData.map(item => {
                        item.checked = false
                        return item
                    })
                }
                //往提交的params中跟新数据
                let assPrintingDTO = this.submitParams?.assPrintingDTO || {}
                assPrintingDTO.mealAddIds = [...new Set(mealAddIds)]
                assPrintingDTO.mealRemoveIds = [...new Set(mealRemoveIds)]
                this.$store.commit('printer/SUBMIT_PARAMS', {
                    assPrintingDTO
                })
            },
            schemeDetail: {
                handler(newVal) {
                    this.printingAllMealList(newVal.assIds)
                },
                deep: true
            }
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
                    //根据关联id获取对应的餐品assId（数据回填）
                    this.defaultMealCheckedList = []
                    if(assIds?.length) {
                        let assIdsChecked = []
                        mealList.map(meal => {
                            if(assIds.includes(meal.assId)) {
                                assIdsChecked.push(meal.assId)
                                this.defaultMealCheckedList.push(meal)
                            }
                        })
                        this.tableChecked = assIdsChecked
                        this.tableData =  this.tableData.map(menu => {
                            //所有的餐品都被选中的时候，父级默认勾选
                            menu.checked = menu.mealList.every(meal => assIdsChecked.includes(meal.assId))
                            return menu
                        })
                    }
                    this.allMealList = mealList
                    this.$store.commit('printer/SUBMIT_PARAMS', {
                        assPrintingDTO: {
                            mealAddIds: [],
                            mealRemoveIds: [],
                            materialIds: this.schemeDetail.materialIds || []
                        }
                    })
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
                    obj.mealList.map(meal => {
                        //tableChecked中是否已经有该assId,没有的话就push
                        if(!this.tableChecked.includes(meal.assId)) {
                            this.tableChecked.push(meal.assId)
                            this.mealCheckChangeFun(meal, obj)
                        }
                    })
                }else {
                    obj.mealList.map(meal => {
                        //删除该菜单下的餐品assId
                        this.tableChecked = this.tableChecked.filter(assId => assId !== meal.assId)
                        this.mealCheckChangeFun(meal, obj)
                    })
                }
            },
            setMenuIndeterminate(mealList) {
                //判度是否全部选中
                if(mealList.every(item => this.tableChecked.includes(item.assId))){
                    return false
                }
                //菜单的半选中状态
                return mealList.some(item => this.tableChecked.includes(item.assId))
            },
            //餐品选中改变的事件
            mealCheckChangeFun(meal, menu) {
                //独立配置不继承父级或者标签方案(需要联动勾选)
                if(this.schemeDetail.type === 3 ||  meal.printerExtendEnable === 0) {
                    //筛选出所有相同的餐品id的assId
                    let list = []
                    this.allMealList.map(item => {
                        if(item.id === meal.id) {
                            list.push(item.assId)
                        }
                    })
                    if(this.tableChecked.includes(meal.assId)) {
                        //勾选
                        list.map(assId => {
                            if(!this.tableChecked.includes(assId)) {
                                this.tableChecked.push(assId)
                            }
                        })
                    }else {
                        //取消勾选
                        this.tableChecked = this.tableChecked.filter(assId => {
                            return !list.includes(assId)
                        })
                    }
                }
                //如果所有餐品都选中了，则将菜单勾选
                this.tableData = this.tableData.map(item => {
                    if(item.assId === menu.assId) {
                        item.checked = item.mealList.every(meal => this.tableChecked.includes(meal.assId))
                    }
                    return item
                })
            },
            //校验是否是继承父级的
            checkPrinterExtendEnable(callback) {
                if(this.printerExtendEnableMealList?.length) {
                    let mealText = this.printerExtendEnableMealList.map(item => item.name).join('、')
                    this.$bus.$emit('confirmModal', {
                        visible: true,
                        title: this.$t('tips'),
                        // <div>餐品：${mealText}</div><div class="mt-20">以上餐品打印机方案为继承父级，由于您选择的与其父级配置不一致，则保存后相关餐品的后厨打印机设置就变为独立配置。</div>
                        content: `${this.langReplace(this.$t('isPrintExtendTips'), mealText)}`,
                        confirmCallback: ({hideModal}) => {
                            hideModal()
                            callback && callback()
                        }
                    })
                }else {
                    callback && callback()
                }
            }
        }
    }

</script>

<style>

</style>
