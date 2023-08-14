<template>
    <div class="default-card pb-24">
        <div class="w-100 px-40 pt-40 d-flex justify-content-between" style="margin-bottom: 60px;">
            <SubTitle :title="$t('menuManageList')"></SubTitle>
            <div>
                <b-button
                    size="md"
                    variant="primary"
                    @click="$refs.ImportExportPopup.visible = true"
                >{{$t('importAndExport')}}
                </b-button>
                <b-button
                    v-ripple.400="'rgba(255, 255, 255, 0.15)'"
                    variant="danger"
                    class="ml-20"
                    @click.stop="$refs.EffectiveDate.visible = true"
                >
                    <div>{{$t('publishUpdate')}}</div> 
                    <small class="pt-1">{{publiceTime}}</small>
                </b-button>
            </div>
        </div>
        <Tab :tabArr.sync="tabArr" :activeIndex.sync="activeIndex">
            <template slot="right" v-if="activeIndex === 0">
                <b-button
                    @click="$refs.Menu.sortVisible = true"
                    class="resetBtn cancel-btn py-0 h-32"
                    variant="outline-primary">
                    {{$t('sortManager')}}
                </b-button>
                <b-button
                    @click="$refs.Menu.deleteFun()"
                    class="resetBtn cancel-btn ws-noWrp py-0 ml-20 h-32"
                    variant="outline-primary">
                    {{$t('delete')}}
                </b-button>
                <b-button
                    @click="addNewMenuFun"
                    class="resetBtn ws-noWrp ml-20 h-32 py-0 d-flex align-items-center"
                    variant="primary">
                    <feather-icon icon="PlusIcon" size="18"/>
                    <span>{{$t('addNew')}}</span>
                </b-button>
            </template>
            <template slot="right" v-if="activeIndex === 1">
                <b-button
                    @click="$refs.Group.updateChannelFun()"
                    class="resetBtn cancel-btn py-0 h-32"
                    variant="outline-primary"
                >{{$t('updateOrdering')}}
                </b-button>
                <b-button
                    @click="$refs.Group.deleteFun()"
                    class="resetBtn cancel-btn ws-noWrp py-0 ml-20 h-32"
                    variant="outline-primary"
                >{{$t('delete')}}
                </b-button>
                <b-button
                    @click="addMenuGroupFun"
                    class="resetBtn ws-noWrp ml-20 h-32 py-0 d-flex align-items-center"
                    variant="primary">
                    <feather-icon icon="PlusIcon" size="18"/>
                    <span>{{$t('addNewMenuGroup')}}</span>
                </b-button>
            </template>
            <template slot="right" v-if="activeIndex === 2">
                <b-button
                    @click="$refs.Meal.editTaxFun()"
                    class="resetBtn cancel-btn py-0 h-32"
                    variant="outline-primary">
                    {{$t('taxChannge')}}
                </b-button>
                <b-button
                    @click="$refs.Meal.editDescriptionFun()"
                    class="resetBtn cancel-btn py-0 h-32 ml-20"
                    variant="outline-primary">
                    {{$t('updateDes')}}
                </b-button>
                <b-button
                    @click="$refs.Meal.deleteFun()"
                    class="resetBtn cancel-btn ws-noWrp py-0 ml-20 h-32"
                    variant="outline-primary"
                >{{$t('delete')}}
                </b-button>
                <b-button
                    @click="addMealFun"
                    class="resetBtn ws-noWrp ml-20 h-32 py-0 d-flex align-items-center"
                    variant="primary">
                    <span>{{$t('addNewMeal')}}</span>
                </b-button>
            </template>
            <template slot="right" v-if="activeIndex === 3">
                <b-button
                    @click="$refs.Charging.deleteFun()"
                    class="resetBtn cancel-btn ws-noWrp py-0 ml-20 h-32"
                    variant="outline-primary"
                >{{$t('delete')}}
                </b-button>
                <b-button
                    @click="addChargingFun"
                    class="resetBtn ws-noWrp ml-20 h-32 py-0 d-flex align-items-center"
                    variant="primary">
                    <feather-icon icon="PlusIcon" size="18"/>
                    <span>{{$t('addModifier')}}</span>
                </b-button>
            </template>
        </Tab>
        <Menu ref="Menu" v-show="activeIndex === 0"></Menu>
        <Group ref="Group" v-show="activeIndex === 1"></Group>
        <Meal ref="Meal" v-show="activeIndex === 2"></Meal>
        <Charging ref="Charging" v-show="activeIndex === 3"></Charging>
        <!--新建菜单-->
        <MenuActionPopup ref="MenuActionPopup"></MenuActionPopup>
        <!--新建菜单分组-->
        <GroupActionPopup ref="GroupActionPopup"></GroupActionPopup>
        <!--新建餐品-->
        <MealActionPopup ref="MealActionPopup"></MealActionPopup>
        <!--新建口味加料库-->
        <ChargingActionPopup ref="ChargingActionPopup"></ChargingActionPopup>
        <!--发布更新-->
        <EffectiveDate ref="EffectiveDate"></EffectiveDate>
        <!--导入导出-->
        <ImportExportPopup ref="ImportExportPopup"></ImportExportPopup>
        <!-- 管理税 -->
        <TaxPopup></TaxPopup>
    </div>
</template>

<script>
    import Menu from './menu/index'
    import Group from './group/index'
    import Meal from './meal/index'
    import Charging from './charging/index'
    import MenuActionPopup from './menu/components/MenuActionPopup'
    import MealActionPopup from './meal/components/MealActionPopup'
    import GroupActionPopup from './group/components/GroupActionPopup'
    import ChargingActionPopup from './charging/components/ChargingActionPopup'
    import EffectiveDate from '../components/EffectiveDate'
    import ImportExportPopup from '../components/ImportExportPopup/index'
    import {publish_updates_detail} from '@/api/modules/product'
    import TaxPopup from '@/views/pay/tax-others/components/TaxPopup.vue'
    import { formatAMPM} from '@/utils/time'
    import { mapState } from 'vuex'

    export default {
        components: {
            Menu,
            Group,
            Meal,
            Charging,
            MenuActionPopup,
            MealActionPopup,
            GroupActionPopup,
            ChargingActionPopup,
            EffectiveDate,
            ImportExportPopup,
            TaxPopup
        },
        data() {
            return {
                tabArr: [
                    {text: this.$t('menu')},
                    {text: this.$t('menugroup')},
                    {text: this.$t('meal')},
                    {text: this.$t('charge')}
                ],
                activeIndex: 0,
                publiceTime:''
            }
        },
        computed: {
        ...mapState('user', ['merchantDetail']),
        },
        created() {
            this.activeIndex = this.$route.params?.tabIndex
        },
        mounted(){
            this.getPubilceTime()
            this.$bus.$on('updatePublishTime', this.getPubilceTime)
        },
        beforeDestroy(){
            this.$bus.$off('updatePublishTime')
        },
        methods: {
            //新建菜单
            addNewMenuFun() {
                this.$store.commit('menuList/SET_ACTION_POPUP', {
                    visible: true
                })
            },
            //新建菜单分组
            addMenuGroupFun() {
                this.$store.commit('groupList/SET_ACTION_POPUP', {
                    visible: true
                })
            },
            addChargingFun() {
                this.$store.commit('chargingList/SET_ACTION_POPUP', {
                    visible: true
                })
            },
            addMealFun() {
                this.$store.commit('mealList/SET_ACTION_POPUP', {
                    visible: true
                })
            },
            //获取发布更新时间
            getPubilceTime(){
                publish_updates_detail(this.merchantDetail.merchantId).then(res =>{
                    if(res.publishTime){
                        this.publiceTime = formatAMPM(res.publishTime, 'MM/dd hh:mm AM/PM')
                    }
                })
            }
        }
    }

</script>

<style lang="scss" scoped>
    .h-32 {
        height: 32px;
    }
</style>
