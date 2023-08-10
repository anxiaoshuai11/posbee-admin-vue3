<template>
    <PSidebar
        :visible.sync="actionPopup.visible"
        :title="popupTitle"
        @cancel="cancelFun"
        :router="routerText()"
    >
        <div class="groupWrp w-100 h-100" v-show="popupStep === 1">
            <div class="content mx-auto">
                <div class="font-medium-4 mb-20">{{$t('baseInfo')}}</div>
                <div class="d-flex">
                    <v-select
                        class="w-200"
                        v-model="pathForm.menu"
                        :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                        label="name"
                        :options="menuOptions"
                        :clearable="false"
                        :placeholder="$t('menu')"
                        @input="menuChangeFun"
                    />
                    <v-select
                        class="w-200 ml-40"
                        v-model="pathForm.firstGroup"
                        :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                        label="name"
                        :options="firstOptions"
                        :placeholder="$t('firstGroup')"
                        @input="firstGroupChangeFun"
                    />
                    <v-select
                        class="w-200 ml-40"
                        v-model="pathForm.secondGroup"
                        :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                        label="name"
                        :options="secondOptions"
                        :placeholder="$t('levelTwo')"
                    />
                </div>
                <div class="w-100 d-flex justify-content-center">
                    <b-button
                        class="px-40 mt-40"
                        variant="primary"
                        @click="nextBtn"
                        :disabled="!pathForm.menu"
                    >{{ $t('nextStep') }}
                    </b-button>
                </div>
            </div>
        </div>
        <div class="mt-40" v-show="popupStep === 2">
            <div class="wrapper d-flex">
                <SubNav
                    ref="subNav"
                    :menus="menusNav"
                    :thresholdValue="150"
                    :scrollContainerId="scrollContainerId"
                    :positionId="positionId">
                </SubNav>
                <div class="w-100 position-relative">
                    <div class="contentWrp" :id="scrollContainerId">
                        <validation-observer
                            class="formWrp"
                            ref="groupForm"
                            tag="form"
                        >
                            <!--基础信息-->
                            <BaseSetting :class="posClass" id="groupBase" ref="BaseSetting"
                                         :initData="itemDetail"></BaseSetting>
                            <!--餐品-->
                            <Meal :class="posClass" id="groupMeal" ref="Meal" :initData="itemDetail"></Meal>
                            <!--子分组-->
                            <SubGroup
                                v-if="itemDetail.level ? itemDetail.level !== 3 : isShowSub"
                                :class="posClass"
                                id="groupSubGroup"
                                ref="SubGroup"
                                :initData="itemDetail">
                            </SubGroup>
                            <!--税-->
                            <Tax :class="posClass" id="groupTax" ref="Tax" :initData="itemDetail"></Tax>
                            <!--点餐渠道-->
                            <Channel :class="posClass" id="groupChannel" ref="Channel" :initData="itemDetail"></Channel>
                            <!--高级配置-->
                            <AdvancedSetting ref="AdvancedSetting" :initData="itemDetail"></AdvancedSetting>
                        </validation-observer>
                    </div>
                    <div class="footerWrp">
                        <div class="btnWrp w-100  px-40 pt-20 d-flex justify-content-end align-items-start">
                            <SubmitButton :loading="showLoading" :text="$t('save')" @click="submitFun"/>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <!-- 编辑税 -->
        <TaxPopup></TaxPopup>
    </PSidebar>
</template>

<script>
    import {navOptions} from './nav'
    import BaseSetting from './BaseSetting'
    import Tax from './Tax'
    import Channel from '../../../components/Channel'
    import AdvancedSetting from './AdvancedSetting'
    import {pagePosition} from '@/mixins/pagePosition'
    import Meal from './Meal'
    import SubGroup from './SubGroup'
    import {mapState} from 'vuex'
    import {
        menu_parents,
        menu_list_next,
        menu_creat,
        menu_detail,
        menu_update
    } from '@/api/modules/product'
    import TaxPopup from '@/views/pay/tax-others/components/TaxPopup.vue'

    export default {
        components: {
            BaseSetting,
            Tax,
            Channel,
            AdvancedSetting,
            Meal,
            SubGroup,
            TaxPopup
        },
        mixins: [pagePosition],
        data() {
            return {
                //弹窗的步骤
                popupStep: 1,
                scrollContainerId: 'groupAddWrp',
                posClass: 'groupAddPos',
                positionId: '',
                sortNum: '',
                menuOptions: [],
                firstOptions: [],
                secondOptions: [],
                pathForm: {
                    menu: null,
                    firstGroup: null,
                    secondGroup: null
                },
                showLoading: false,
                //详情
                itemDetail: {},
                menusNav: [],
                isShowSub: true
            }
        },
        computed: {
            ...mapState('user', ['merchantDetail']),
            ...mapState('groupList', ['actionPopup']),
            popupTitle() {
                if (this.actionPopup?.menuId) {
                    return `${this.$t('editCategory')}`
                }
                return this.popupStep === 1 ? this.$t('selectMenuCategory') : this.$t('createdCategory')
            }
        },
        watch: {
            actionPopup(newVal) {
                if (!newVal.visible) {
                    this.$refs.subNav?.toPageTopFun()
                    Object.assign(this.$data, this.$options.data())
                    this.menusNav = JSON.parse(JSON.stringify(navOptions))
                    return
                }
                //详情
                this.popupStep = newVal?.menuId ? 2 : 1
                if (newVal.menuId) {
                    menu_detail(newVal.menuId).then(res => {
                        if (res.printerNums) {
                            res.printerNums = JSON.parse(res.printerNums)
                        }
                        if(res.level === 3) {
                            //过虐掉子分组的节点
                            this.menusNav = navOptions.filter(item => {
                                return item.type !== 'groupSubGroup'
                            })
                        }
                        this.itemDetail = res
                        //滚动到对应的节点
                        if (newVal.scrollNode) {
                            this.$refs.subNav.toPageNodeFun(newVal.scrollNode)
                        }
                    })
                }
                //是否有默认路径
                if (newVal.pathForm) {
                    this.popupStep = 2
                    for (let key in this.pathForm) {
                        this.pathForm[key] = newVal.pathForm[key]
                    }
                }
                if (this.popupStep === 1) {
                    //获取所有的菜单
                    menu_parents({
                        merchantId: this.merchantDetail.merchantId,
                        menuName: ''
                    }).then(res => {
                        this.menuOptions = res
                    })
                }
            },
            popupStep(newVal) {
                if(newVal === 2) {
                    this.$nextTick(() =>{
                    this.$refs.groupForm.reset()
                    this.$refs.BaseSetting.resetData()
                    this.$refs.Meal.resetData()
                    this.$refs.SubGroup?.resetData()
                    this.$refs.Tax.resetData()
                    this.$refs.Channel.resetData()
                    this.$refs.AdvancedSetting.resetData()
                    });

                }
            }
        },
        created() {
            this.$store.commit('groupList/SET_ACTION_POPUP', {
                visible: false
            })
        },
        methods: {
            routerText() {
                if (this.popupStep === 1) {
                    return
                }
                const {pathForm} = this
                if (pathForm.secondGroup) {
                    return pathForm.secondGroup.paths.join('/')
                }
                if (pathForm.firstGroup) {
                    return pathForm.firstGroup.paths.join('/')
                }
                return pathForm.menu?.name || ''
            },
            nextBtn() {
                this.popupStep = 2
                if(this.pathForm.secondGroup === null) {
                    this.menusNav = JSON.parse(JSON.stringify(navOptions))
                    this.isShowSub = true
                }else{
                    //过虐掉子分组的节点
                    this.menusNav = navOptions.filter(item => {
                        return item.type !== 'groupSubGroup'
                    })
                    this.isShowSub = false
                }
            },
            menuChangeFun(val) {
                this.pathForm.firstGroup = null
                this.pathForm.secondGroup = null
                if (val?.id) {
                    menu_list_next(val.id).then(res => {
                        this.firstOptions = res || []
                    })
                }
            },
            firstGroupChangeFun(val) {
                this.pathForm.secondGroup = null
                if (val?.menuId) {
                    menu_list_next(val.menuId).then(res => {
                        this.secondOptions = res || []
                    })
                }
            },
            submitFun() {
                this.$refs.groupForm.validate().then(success => {
                    if (!success) {
                        return
                    }

                    let baseForm = this.$refs.BaseSetting.baseForm
                    let mealOfMenuList = this.$refs.Meal.sortList
                    //过滤掉不可编辑的多规格
                    let priceList = mealOfMenuList.filter(item => item.priceStrategyType !== 2)
                    //判断可编辑餐品的价格是否全部填写了
                    if(priceList.some(item => !item.basePrice)){
                        this.$message.error(`${$t('enterMealPriceTips')}`)
                        return
                    }
                    //判断餐品的名称是否全部填写了
                    if(mealOfMenuList.some(item => !item.name)) {
                        this.$message.error(`${$t('enterMealNameTips')}`)
                        return
                    }
                    mealOfMenuList = mealOfMenuList.map((item, sort) => {
                        return {
                            ...item,
                            mealSort: sort,
                            // //如果是快捷创建的，则需要basePrice
                            // basePrice: item.mealId ? '' : Number(item.basePrice) * 100,
                            basePrice: Number(item.basePrice) * 100,
                            menuMealSort: item.menuMealSort,
                            priceStrategyType: item.priceStrategyType || 1
                        }
                    })
                    let removeMealAssIds = this.$refs.Meal.removeMealAssIds
                    let channelIds = this.$refs.Channel.channelIds
                    let taxForm = this.$refs.Tax.taxForm
                    let setForm = this.$refs.AdvancedSetting.setForm

                    let childMenuList = []
                    //如果为三级分组，则不需要子分组
                    if (this.itemDetail.level !== 3) {
                        childMenuList = this.$refs.SubGroup.childMenuList
                    }

                    this.showLoading = true
                    let params = {
                        assMealMenu: {
                            //勾选的渠道ids
                            channelIds,
                            //添加的菜单分组
                            childMenuList,
                            //税ids
                            taxIds: taxForm.taxIds,
                            mealOfMenuList,
                            removeMealAssIds
                        },
                        taxExtengEnable: taxForm.taxExtengEnable,
                        ...baseForm,
                        //继承隐藏口味加料库选项的价格
                        materialPriceHideExtendEnable: 0,
                        merchantId: this.merchantDetail.merchantId,
                        ...setForm,
                        printerNums: setForm.printerExtendEnable === 1 ? JSON.stringify([]) : JSON.stringify(setForm.printerNums)
                    }

                    if (this.actionPopup.menuId) {
                        this.updateMenuFun(params)
                    } else {
                        this.creatMenuFun(params)
                    }
                })
            },
            //新建菜单分组
            creatMenuFun(params) {
                menu_creat({
                    ...params,
                    //父级id，新建的时候是0
                    pid: this.getPidFun().pid,
                    //级别，默认0
                    level: this.getPidFun().level,
                }).then(res => {
                    this.ajaxSuccess()
                }).catch(err => {
                    this.showLoading = false
                })
            },
            updateMenuFun(params) {
                menu_update({
                    ...params,
                    id: this.actionPopup.menuId,
                    level: this.itemDetail.level,
                    pid: this.itemDetail.pid
                }).then(res => {
                    this.ajaxSuccess()
                }).catch(err => {
                    this.showLoading = false
                })
            },
            ajaxSuccess() {
                const {itemDetail} = this
                //编辑
                if(itemDetail.name) {
                    //刷新推荐菜单的列表
                    if(itemDetail.level === 3) {
                        this.$bus.$emit('getTertiaryMenuList')
                    }else if(itemDetail.level === 2) {
                        this.$bus.$emit('getSecondMenuList')
                    }else if(itemDetail.level === 1) {
                        this.$bus.$emit('menuListFirst')
                    }
                }else {
                    //刷新菜单列表
                    this.$bus.$emit('getMenuChildList')
                    //刷新推荐页面的菜单列表
                    this.$bus.$emit('menuListFirst')
                }

                this.$message.success()
                this.cancelFun()
                this.showLoading = false
            },
            getPidFun() {
                const {pathForm} = this
                if (pathForm.secondGroup) {
                    return {
                        pid: pathForm.secondGroup.menuId,
                        level: 3
                    }
                }
                if (pathForm.firstGroup) {
                    return {
                        pid: pathForm.firstGroup.menuId,
                        level: 2
                    }
                }
                return {
                    pid: pathForm.menu.id,
                    level: 1
                }
            },
            cancelFun() {
                this.$store.commit('groupList/SET_ACTION_POPUP', {
                    visible: false
                })
            }
        }
    }

</script>

<style lang="scss" scoped>
    .groupWrp {
        background-color: #ffffff;
        padding-top: 20vh;
        box-sizing: border-box;
        display: flex;
        justify-content: center;

        .content {
            width: fit-content;
        }
    }

    .wrapper {
        width: 100%;
        height: 100vh;
        padding: 0 8vw;
        box-sizing: border-box;

        .contentWrp {
            height: calc(100vh - 140px);
            margin-left: 60px;
            overflow-x: hidden;
            overflow-y: scroll;
            -ms-overflow-style: none;
            scrollbar-width: none;

            &::-webkit-scrollbar {
                display: none;
            }
        }

        .formWrp {
            width: 100%;
            padding-bottom: 98px;
        }

        .footerWrp {
            width: 100%;
            height: 98px;
            position: absolute;
            bottom: 142px;
            left: 0;
            box-sizing: border-box;
            z-index: 20;
            padding-left: 60px;
            filter: drop-shadow(0px -1px 20px rgba(0, 0, 0, 0.05));

            .btnWrp {
                height: inherit;
                background-color: #ffffff;
            }
        }
    }
</style>
