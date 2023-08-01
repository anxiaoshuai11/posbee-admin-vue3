<template>
    <PSidebar :visible.sync="actionPopup.visible" :title="popupTitle" @cancel="cancelFun">
        <div class="wrapper mt-40 d-flex">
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
                        ref="menuForm"
                        tag="form"
                    >
                        <!--基础信息-->
                        <BaseSetting :class="posClass" ref="BaseSetting" :initData="groupDetail"></BaseSetting>
                        <!--菜单分组-->
                        <Group :class="posClass" ref="Group" :initData="groupDetail"></Group>
                        <!--价格&税-->
                        <Tax :class="posClass" ref="Tax" :initData="groupDetail"></Tax>
                        <!--点餐渠道-->
                        <Channel id="menuChannel" :class="posClass" ref="Channel" :initData="groupDetail"></Channel>
                        <!--高级配置-->
                        <AdvancedSetting ref="AdvancedSetting" :initData="groupDetail"></AdvancedSetting>
                    </validation-observer>
                </div>
                <div class="footerWrp">
                    <div class="btnWrp w-100  px-40 pt-20 d-flex justify-content-end align-items-start">
                        <SubmitButton :loading="showLoading" :text="$t('save')" @click="submitFun"/>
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
    import Group from './Group'
    import AdvancedSetting from './AdvancedSetting'
    import {pagePosition} from '@/mixins/pagePosition'
    import {mapState} from 'vuex'
    import {
        menu_creat,
        menu_detail,
        menu_update
    } from '@/api/modules/product'

    import TaxPopup from '../../../../pay/tax-others/components/TaxPopup.vue'

    export default {
        components: {
            BaseSetting,
            Tax,
            Group,
            Channel,
            AdvancedSetting,
            TaxPopup
        },
        mixins: [pagePosition],
        data() {
            this.menusNav = [...navOptions]
            return {
                scrollContainerId: 'menuPopupContainer',
                posClass: 'menuPopupPos',
                positionId: '',
                sortNum: '',
                showLoading: false,
                //编辑
                groupDetail: {}
            }
        },
        computed: {
            ...mapState('user', ['merchantDetail']),
            ...mapState('menuList', ['actionPopup']),
            popupTitle() {
                return this.actionPopup.menuId ? this.$t('editMenu') : this.$t('addNew')
            }
        },
        watch: {
            'actionPopup.visible'(newVal) {
                if (newVal) {
                    let arr = ['BaseSetting', 'Group', 'Tax', 'Channel', 'AdvancedSetting']
                    this.$nextTick(() =>{
                        this.$refs.subNav?.toPageTopFun()
                        this.$refs.menuForm.reset()
                        arr.map(item => {
                            this.$refs[item].resetData()
                        })
                    })
                }
            },
            'actionPopup.menuId'(newVal) {
                if (!newVal) {
                    return
                }
                this.getMenuDetailFun(newVal)
            }
        },
        created() {
            this.$store.commit('menuList/SET_ACTION_POPUP', {
                visible: false
            })
        },
        methods: {
            //获取菜单详情
            getMenuDetailFun(menuId) {
                menu_detail(menuId).then(res => {
                    if(res.printerNums) {
                        res.printerNums = JSON.parse(res.printerNums)
                    }
                    this.groupDetail = res
                })
            },
            submitFun() {
                this.$refs.menuForm.validate().then((success) => {
                    if (!success) {
                        return
                    }
                    this.showLoading = true

                    let baseForm = this.$refs.BaseSetting.baseForm
                    let childMenuList = this.$refs.Group.childMenuList
                    let taxIds = this.$refs.Tax.taxIds
                    let channelIds = this.$refs.Channel.channelIds
                    let setForm = this.$refs.AdvancedSetting.setForm

                    let params = {
                        assMealMenu: {
                            //勾选的渠道ids
                            channelIds,
                            //添加的菜单分组
                            childMenuList,
                            //税ids
                            taxIds,
                            mealOfMenuList: [],
                            removeMealAssIds: []
                        },
                        ...baseForm,
                        //继承隐藏口味加料库选项的价格
                        materialPriceHideExtendEnable: 0,
                        merchantId: this.merchantDetail.merchantId,
                        //继承选择打印机设置
                        // printerExtendEnable: '',
                        //打印机编号集,数组
                        ...setForm,
                    }
                    if (this.actionPopup.menuId) {
                        this.updateMenuFun(params)
                    } else {
                        this.creatMenuFun(params)
                    }
                })
            },
            //新建菜单
            creatMenuFun(params) {
                menu_creat({
                    ...params,
                    //父级id，新建的时候是0
                    pid: 0,
                    //级别，默认0
                    level: 0,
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
                    level: 0
                }).then(res => {
                    this.ajaxSuccess()
                }).catch(err => {
                    this.showLoading = false
                })
            },
            ajaxSuccess() {
                //刷新推荐页面的菜单列表
                this.$bus.$emit('menuListFirst')
                //刷新菜单列表
                this.$bus.$emit('menuTableList')
                this.$message.success()
                this.cancelFun()
                this.showLoading = false
            },
            cancelFun() {
                this.$store.commit('menuList/SET_ACTION_POPUP', {
                    visible: false
                })
            }
        }
    }

</script>

<style lang="scss" scoped>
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
