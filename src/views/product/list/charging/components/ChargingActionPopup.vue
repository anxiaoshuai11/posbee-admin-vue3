<template>
    <PSidebar
            :visible.sync="actionPopup.visible"
            :title="popupTitle"
            @cancel="cancelFun"
            @confirm="submitFun"
            router=""
    >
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
                            ref="chargingForm"
                            tag="form"
                    >
                        <!--基础信息-->
                        <BaseSetting :class="posClass" id="chargingBase" ref="BaseSetting"
                                     :initData="chargingDetail"></BaseSetting>
                        <!--口味加料库选项-->
                        <FeedOptions :class="posClass" id="chargingOp" ref="FeedOptions"
                                     :initData="chargingDetail"></FeedOptions>
                        <!--选项设置-->
                        <OptionSetting :class="posClass" id="chargingSet" ref="OptionSetting"
                                       :initData="chargingDetail"></OptionSetting>
                        <!--关联餐品-->
                        <AssociatedMeal :class="posClass" id="chargingAssociated" ref="AssociatedMeal"
                                        :initData="chargingDetail"></AssociatedMeal>
                        <!--点餐渠道-->
                        <Channel :class="posClass" id="chargingChannel" ref="Channel"
                                 :initData="chargingDetail"></Channel>
                        <!--打印相关-->
                        <Print :class="posClass" id="chargingPrint" ref="Print" :initData="chargingDetail"></Print>
                    </validation-observer>
                </div>
                <!-- <div class="footerWrp">
                    <div class="btnWrp w-100  px-40 pt-20 d-flex justify-content-end align-items-start">
                        <SubmitButton :loading="showLoading" :text="$t('save')" @click="submitFun"/>
                    </div>
                </div> -->
            </div>
        </div>
    </PSidebar>
</template>

<script>
    import {navOptions} from './nav'
    import BaseSetting from './BaseSetting'
    import Channel from '../../../components/Channel'
    import {pagePosition} from '@/mixins/pagePosition'
    import FeedOptions from './FeedOptions'
    import OptionSetting from './OptionSetting'
    import AssociatedMeal from './AssociatedMeal'
    import Print from './Print'
    import {mapState} from 'vuex'
    import {
        material_create,
        material_detail,
        material_update
    } from '@/api/modules/product'

    export default {
        components: {
            BaseSetting,
            Channel,
            FeedOptions,
            OptionSetting,
            AssociatedMeal,
            Print
        },
        mixins: [pagePosition],
        data() {
            this.menusNav = [...navOptions]
            return {
                scrollContainerId: 'chargingAddWrp',
                posClass: 'chargingAddPos',
                positionId: '',
                rootMargin: '1px 0% -45% 0%',

                //编辑
                chargingDetail: {},
            }
        },
        computed: {
            ...mapState('user', ['merchantDetail']),
            ...mapState('chargingList', ['actionPopup']),
            popupTitle() {
                return this.actionPopup.id && !this.actionPopup.copy ? this.$t('editModifier') : this.$t('addModifier')
            }
        },
        watch: {
            actionPopup: {
                handler(newVal) {
                    if (newVal.visible) {
                        let arr = ['BaseSetting', 'FeedOptions', 'OptionSetting', 'AssociatedMeal', 'Channel', 'Print']

                        this.$nextTick(() => {
                            this.$refs.subNav?.toPageTopFun()
                            this.$refs.chargingForm.reset()
                            arr.map(item => {
                                this.$refs[item].resetData()
                            })
                        })

                        //编辑
                        if (newVal.id) {
                            this.materialDetailFun(newVal.id)
                        }
                    } else {
                        // this.showLoading = false
                    }
                },
                deep: true
            }
        },
        created() {
            this.$store.commit('chargingList/SET_ACTION_POPUP', {
                visible: false
            })
        },
        methods: {
            //查询详情
            materialDetailFun(id) {
                material_detail(id).then(res => {
                    this.chargingDetail = res
                })
            },
            submitFun({showSubmitLoading}) {
                this.$refs.chargingForm.validate().then(success => {
                    if (!success) {
                        return
                    }
                    showSubmitLoading(true)
                    let baseForm = this.$refs.BaseSetting.baseForm
                    let optionList = this.$refs.FeedOptions.optionList
                    let optionForm = this.$refs.OptionSetting.optionForm
                    let mealList = this.$refs.AssociatedMeal.mealList
                    let channelIds = this.$refs.Channel.channelIds
                    let printerNums = this.$refs.Print.printerNums

                    let assMaterialDTO = {
                        //勾选的渠道ids
                        channelIds,
                        //关联的餐品添加修改列表
                        mealList,
                        //选项列表(价格为分)
                        optionList
                    }
                    let params = {
                        assMaterialDTO,
                        ...baseForm,
                        ...optionForm,
                        merchantId: this.merchantDetail.merchantId,
                        //打印机编号集,数组[1,2,3]
                        printerNums: printerNums ? JSON.stringify(printerNums) : JSON.stringify([])
                    }
                    if (this.actionPopup.id && !this.actionPopup.copy) {
                        this.materialUpdateFun(params, {showSubmitLoading})
                    } else {
                        this.createChargingFun(params, {showSubmitLoading})
                    }
                })
            },
            //新建
            createChargingFun(params, {showSubmitLoading}) {
                material_create(params).then(res => {
                    showSubmitLoading(false)
                    //更新列表
                    this.$bus.$emit('materialPageList')
                    this.$store.commit('chargingList/SET_ACTION_POPUP', {
                        visible: false
                    })
                    this.$message.success()
                    this.$store.commit('chargingList/ACTION_POPUP_IS_CLOSE', true)
                }).catch(err => {
                    showSubmitLoading(false)
                })
            },
            //编辑
            materialUpdateFun(params, {showSubmitLoading}) {
                material_update({
                    ...params,
                    id: this.actionPopup.id
                }).then(res => {
                    this.$bus.$emit('materialPageList')
                    this.cancelFun()
                    this.$message.success()
                    this.$store.commit('chargingList/ACTION_POPUP_IS_CLOSE', true)
                }).catch(err => {
                    showSubmitLoading(false)
                })
            },
            cancelFun() {
                this.$store.commit('chargingList/SET_ACTION_POPUP', {
                    visible: false
                })
                this.$store.commit('chargingList/ACTION_POPUP_IS_CLOSE', true)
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
