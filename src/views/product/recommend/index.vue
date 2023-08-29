<template>
    <div class="recommend">
        <Menu :checkAllMenu.sync="checkAllMenu"></Menu>
        <vue-perfect-scrollbar
            :settings="{maxScrollbarLength: 150}"
            class="w-100 position-relative"
        >
            <b-row class="w-100 d-flex align-items-center justify-content-between py-40 m-0">
                <b-col lg="4" md=6 sm="6" class="pl-40">
                    <b-input-group class="input-group-merge">
                        <b-input-group-prepend is-text class="cursor-pointer" @click="searchMealFun">
                            <feather-icon icon="SearchIcon" size="20" style="color: #D9D9D9"/>
                        </b-input-group-prepend>
                        <b-form-input
                            trim
                            v-model="keywords"
                            @blur="searchMealFun"
                            @keyup.enter.native="searchMealFun"
                            :placeholder="$t('searchItem')"
                            style="height: 38px;"/>
                    </b-input-group>
                </b-col>
                <b-col lg="4" md="6" sm="6" class="d-flex justify-content-end pr-28">
                    <b-button
                        v-ripple.400="'rgba(255, 255, 255, 0.15)'"
                        variant="danger"
                        @click.stop="releaseFun"
                    >{{ $t('publishUpdate') }}
                    </b-button>
                </b-col>
            </b-row>
            <div v-if="!curFirstGroup.menuId && !checkAllMenu" class="w-100 emptyWrp">
                <div class="line"></div>
                <div class="w-100 h-100 d-flex justify-content-center align-items-center font-medium-4">{{$t('selectMenuGroup')}}</div>
            </div>
            <!--全部菜单分组列表-->
            <template v-if="checkAllMenu && allMenuTable.length">
                <section v-for="(item, index) in allMenuTable" :key="index">
                    <TableHeader
                        :curItem="item"
                        :title="item.name"
                        @sortBtn="sortBtnFun(item)"
                        @newMealBtn="newMealBtnFun('new', item)"
                        @selectMealBtn="newMealBtnFun('select', item)"
                    >
                    </TableHeader>
                    <Table
                        :tableData="item.mealList"
                        @moveBtn="productMoveFun">
                    </Table>
                </section>
            </template>
            <!--没有搜索到内容-->
            <template v-if="checkAllMenu && !allMenuTable.length">
                <div class="emptyWrp d-flex justify-content-center align-items-center font-weight-bolder font-medium-1">
                    {{$t('noContent')}}
                </div>
            </template>
            <template v-if="!checkAllMenu && curFirstGroup.menuId">
                <!--分组-->
                <Subgroup v-if="!isSearch" :flag.sync="flag"></Subgroup>
                <!--分组列表-->
                <template v-if="tableData.length">
                    <TableHeader
                        @sortBtn="sortVisible = true"
                        @newMealBtn="newMealBtnFun('new')"
                        @selectMealBtn="newMealBtnFun('select')"
                    >
                    </TableHeader>
                    <Table
                        :tableData="tableData"
                        @moveBtn="productMoveFun">
                    </Table>
                </template>
                <div v-if="!tableData.length"
                     class="w-100 groupEmpty d-flex flex-column align-items-center justify-content-center">
                    <b-button
                        size="md"
                        style="min-width: 160px;"
                        variant="outline-primary"
                        @click="newMealBtnFun('new')">
                        {{$t('addNewItem')}}
                    </b-button>
                    <b-button
                        size="md"
                        style="min-width: 160px;"
                        class="mt-40"
                        variant="outline-primary"
                        @click="newMealBtnFun('select')">
                        {{$t('addExistItem')}}
                    </b-button>
                </div>
            </template>
        </vue-perfect-scrollbar>
        <!--选择分组-->
        <SelectedGroupModal
            ref="SelectedGroupModal"
            @confirm="selectConfirmFun"
        >
        </SelectedGroupModal>
        <EffectiveDate ref="EffectiveDate"></EffectiveDate>
        <SortTableModal
            v-model="sortVisible"
            :title="$t('itemSort')"
            :columns="sortColumns"
            :tableData="sortTable"
            @confirm="confirmMealSortFun">
            <div class="mb-20" slot="description">
                <span class="font-weight-bolder">{{sortModalName}}</span>
                <span class="ml-8">{{$t('sortItemsIng')}}</span>
            </div>
        </SortTableModal>
        <!--新增餐品-->
        <MealActionPopup ref="MealActionPopup"></MealActionPopup>
        <!--添加已有餐品 -->
        <CopyMealModal
            ref="MealModal"
            :defaultSelected="defaultSelected"
            :modalTitle="$t('addExistItem')"
            @submit="mealSubmitFun"
        ></CopyMealModal>
        <TaxPopup></TaxPopup>
        <!--新建口味加料库-->
        <ChargingActionPopup ref="ChargingActionPopup"></ChargingActionPopup>
    </div>
</template>

<script>
    import Menu from './components/Menu'
    import SelectedGroupModal from '../components/SelectedGroupModal'
    import EffectiveDate from '../components/EffectiveDate'
    import Subgroup from './components/Subgroup'
    import Table from './components/Table'
    import TableHeader from './components/TableHeader'
    import MealActionPopup from '../list/meal/components/MealActionPopup'
    import ChargingActionPopup from '../list/charging/components/ChargingActionPopup.vue'
    import CopyMealModal from '../components/CopyMealModal'
    import TaxPopup from '@/views/pay/tax-others/components/TaxPopup.vue'
    import {mapState, mapGetters} from 'vuex'
    import {
        meal_list_recommend_menu,
        meal_menu_ass_create_update,
        meal_menu_sort,
        menu_list_recommend,
        menu_detail
    } from '@/api/modules/product'

    export default {
        components: {
            Menu,
            SelectedGroupModal,
            Subgroup,
            Table,
            EffectiveDate,
            TableHeader,
            MealActionPopup,
            CopyMealModal,
            ChargingActionPopup,
            TaxPopup
        },
        data() {
            this.sortColumns = [
                {key: 'sort', label: ''},
                {key: 'name', label: this.$t('mealName')}
            ]
            return {
                isSearch: false,
                //搜索关键字
                keywords: '',
                tableData: [],
                sortVisible: false,
                sortTable: [],
                //添加的餐品分组路径
                addMealPath: [],
                //表格的参数
                tableParams: {},
                sortModalName: '',
                //是否勾选全部菜单
                checkAllMenu: false,
                //勾选全部后对应的table列表数据
                allMenuTable: [],
                //添加已有餐品的默认选中餐品的id
                defaultSelected: [],
                //全部菜单按钮勾选的情况下，当前选中的分组信息
                curGroupObj: {},
                // 判断是否有二级分组的一个标识
                flag:false
            }
        },
        computed: {
            ...mapState('user', ['merchantDetail']),
            ...mapState('recommend', ['curFirstGroup', 'curSecondGroup', 'curTertiaryGroup']),
            ...mapGetters('recommend', ['curTableGroup'])
        },
        watch: {
            sortVisible(newVal) {
                if (!newVal) {
                    return
                }
                this.$nextTick(() => {
                    this.setSortTableFun()
                })
            },
            curFirstGroup: {
                handler(newVal) {
                    const {curSecondGroup, checkAllMenu} = this
                    //如果下一级有选项，则当前代码不执行
                    if(curSecondGroup.hasOwnProperty('menuId') || checkAllMenu) {
                        return
                    }
                    if (newVal.menuId) {
                        this.tableParams = {
                            ...newVal,
                            menuId: newVal.menuId,
                            sortType: 1
                        }
                        this.mealListRecommendMenu(this.tableParams)
                    }
                },
                immediate: true
            },
            //二级
            curSecondGroup(newVal) {
                const {curFirstGroup, curTertiaryGroup, checkAllMenu} = this
                if(checkAllMenu) {
                    return
                }
                //如果下一级有选项，则当前代码不执行
                if(!newVal.hasOwnProperty('menuId') && curTertiaryGroup.hasOwnProperty('menuId')) {
                    return
                }
                this.tableParams = {
                    ...newVal,
                    sortType: newVal.menuId ? 2 : 1
                }
                if (!newVal.menuId && newVal?.active) {
                    //全部子分组
                    this.tableParams.menuId = curFirstGroup.menuId || curFirstGroup.menuId
                }else{
                    this.tableParams.menuId =  newVal.menuId || curFirstGroup.menuId
                }
                this.mealListRecommendMenu(this.tableParams)
            },
            //三级
            curTertiaryGroup(newVal) {
                const {checkAllMenu} = this
                if(checkAllMenu) {
                    return
                }
                if(!newVal.hasOwnProperty('menuId')) {
                    return
                }
                const {curSecondGroup} = this
                this.tableParams = {
                    ...newVal,
                    sortType: newVal.menuId ? 2 : 1
                }
                if (!newVal.menuId && newVal?.active) {
                    //全部子分组
                    this.tableParams.menuId = curSecondGroup.menuId || curSecondGroup.menuId
                }else{
                    this.tableParams.menuId =  newVal.menuId || curSecondGroup.menuId
                }
                this.mealListRecommendMenu(this.tableParams)
            },
            checkAllMenu(newVal) {
                if (newVal) {
                    this.searchMealFun()
                }
            }
        },
        created() {
            this.$bus.$on('searchMealFun', this.searchMealFun)
            //刷新列表
            this.$bus.$on('updateRecommendMenuList', () => {
                if(this.checkAllMenu) {
                    this.menuListRecommend()
                }else {
                    this.mealListRecommendMenu()
                }
            })
        },
        beforeDestroy() {
            this.$bus.$off('searchMealFun')
            this.$bus.$off('updateRecommendMenuList')
        },
        methods: {
            setSortTableFun() {
                if(this.checkAllMenu) {
                    this.sortTable = [...this.curGroupObj.mealList]
                }else{
                    const {
                        curFirstGroup,
                        curSecondGroup,
                        curTertiaryGroup
                    } = this

                    if (curTertiaryGroup?.menuId) {
                        this.sortModalName = curTertiaryGroup.menuName
                    } else if (curSecondGroup?.menuId) {
                        this.sortModalName = curSecondGroup.name
                    } else {
                        this.sortModalName = curFirstGroup.menuName
                    }
                    this.sortTable = [...this.tableData]
                }
            },
            sortBtnFun(val) {
                this.sortModalName = val.name
                this.curGroupObj = val
                this.sortVisible = true
            },
            //获取table列表数据
            mealListRecommendMenu(newVal) {
                newVal = newVal || this.tableParams
                meal_list_recommend_menu({
                    mealName: this.keywords,
                    menuId: newVal.menuId,
                    //全部子分组:1 单个子分组:2
                    sortType: newVal.sortType
                }).then(res => {
                    this.allMenuTable = []
                    this.tableData = res
                })
            },
            //勾选了全部菜单之后调用这个查询接口
            menuListRecommend() {
                menu_list_recommend({
                    mealName: this.keywords,
                    menuId: '',
                    merchantId: this.merchantDetail.merchantId
                }).then(res => {
                    this.allMenuTable = []
                    this.tableData = []
                    this.flatteningFun(res)
                })
            },
            flatteningFun(arr) {
                arr.map(item => {
                    if (item.mealList) {
                        this.allMenuTable.push(item)
                    }
                    if (item.childMenuList?.length) {
                        this.flatteningFun(item.childMenuList)
                        delete item.childMenuList
                    }
                })
            },
            //搜索餐品
            searchMealFun() {
                if (this.checkAllMenu) {
                    this.checkAllMenu = true
                    this.menuListRecommend()
                } else {
                    this.mealListRecommendMenu()
                }
            },
            selectConfirmFun(path) {
                this.addMealPath = path
                this.$refs.SelectedGroupModal.visible = false
                let router = path.map(item => {
                    return item.menuName || item.name
                })

                //添加新餐品
                if (this.btnType === 'new') {
                    this.$store.commit('mealList/SET_ACTION_POPUP', {
                        visible: true,
                        router: router.join('/'),
                        addMealPath: path
                    })
                } else if (this.btnType === 'select') {
                    //获取当前选中分组下的详情
                    let menuId = path[path.length - 1]?.menuId
                    menu_detail(menuId).then(res => {

                        this.defaultSelected = res.mealList?.map(item => {
                            return item.mealId
                        })
                    })
                    //添加已有餐品
                    this.$refs.MealModal.visible = true
                }
            },
            //添加餐品
            newMealBtnFun(type, val) {
                if(val) {
                    //一级分组
                    this.$store.commit('recommend/SET_CUR_FIRST_GROUP', {
                        childs: val.childMenuList,
                        menuId: val.id,
                        menuName: val.name
                    })
                }
                this.btnType = type
                // 如果只有一级分组，则不需要弹窗
                if(this.flag){
                    this.$refs.SelectedGroupModal.visible = true
                }else{
                    this.selectConfirmFun([this.curFirstGroup])
                }
            },
            //移动餐品
            productMoveFun() {
                this.$refs.SelectedGroupModal.visible = true
            },
            releaseFun() {
                this.$refs.EffectiveDate.visible = true
            },
            confirmMealSortFun(list) {
                const {curGroupObj} = this

                let tableArr = this.checkAllMenu ? curGroupObj.mealList :this.tableData
                tableArr = tableArr || []

                //获取排序前的menuMealSort顺序
                let menuMealSortArr = tableArr.map(item => {
                    return item.menuMealSort
                })

                let menuIdArr = [...new Set(tableArr.map(item => {
                    return item.menuId
                }))]
                //{85: [mealSort], 54: [mealSort]}; 85为menuId
                let menuIdObj = {}
                menuIdArr.map(menuId => {
                    let arr = tableArr.filter(item => item.menuId === menuId)
                    menuIdObj[menuId] = arr.map(item => {
                        return item.mealSort
                    })
                })
                //先将排序后的还原成排序前
                list = list.map((item, index) => {
                    item.menuMealSort = menuMealSortArr[index]
                    return item
                })
                //进行餐品组内排序
                for (let menuId in menuIdObj) {
                    let arr = list.filter(item => item.menuId == menuId)
                    arr = arr.map((item, index) => {
                        item.mealSort = menuIdObj[menuId][index]
                        return item
                    })
                    list = list.map(item => {
                        let hasObj = arr.find(obj => obj.sort === item.sort)
                        return hasObj ? hasObj : item
                    })
                }
                let sortList = list.map(item => {
                    return {
                        assId: item.assId,
                        mealSort: item.mealSort,
                        menuMealSort: item.menuMealSort
                    }
                })
                this.mealSortListFun(sortList)
            },
            mealSortListFun(sortList) {
                meal_menu_sort({
                    sortList,
                    merchantId: this.merchantDetail.merchantId
                }).then(res => {
                    this.$bus.$emit('updateRecommendMenuList')
                    this.$message.success()
                    this.sortVisible = false
                })
            },
            mealSubmitFun(val, {hideModal, showSubmitLoading}) {
                let lastPath = this.addMealPath[this.addMealPath.length - 1]
                if (lastPath) {
                    showSubmitLoading(true)
                    meal_menu_ass_create_update({
                        mealList: val,
                        menuId: lastPath.menuId,
                        merchantId: this.merchantDetail.merchantId
                    }).then(res => {
                        showSubmitLoading(false)
                        this.mealListRecommendMenu()
                        this.$message.success()
                        this.$refs.MealModal.visible = false
                    }).catch(err => {
                        showSubmitLoading(false)
                    })
                }
            }
        }
    }

</script>

<style lang="scss" scoped>
    .recommend {
        width: 100%;
        height: calc(100vh - 11.6rem);
        background-color: #ffffff;
        display: flex;
    }

    .emptyWrp {
        height: calc(100vh - 24rem);
    }

    .groupEmpty {
        height: calc(100vh - 34rem);
    }
</style>
