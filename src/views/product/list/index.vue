<template>
    <div class="default-card pb-24">
        <div class="w-100 px-40 pt-40 d-flex justify-content-between" style="margin-bottom: 60px;">
            <SubTitle title="菜单管理（列表）"></SubTitle>
            <div>
                <b-button
                    v-show="activeIndex !== 0"
                    size="md"
                    variant="primary"
                    @click="$refs.ImportExportPopup.visible = true"
                >导入导出
                </b-button>
                <b-button
                    v-ripple.400="'rgba(255, 255, 255, 0.15)'"
                    variant="danger"
                    class="ml-20"
                    @click.stop="$refs.EffectiveDate.visible = true"
                >发布更新
                </b-button>
            </div>
        </div>
        <Tab :tabArr.sync="tabArr" :activeIndex.sync="activeIndex">
            <template slot="right" v-if="activeIndex === 0">
                <b-button
                    @click="$refs.Menu.sortVisible = true"
                    class="resetBtn cancel-btn py-0 h-32"
                    variant="outline-primary">
                    排序管理
                </b-button>
                <b-button
                    @click="$refs.Menu.deleteFun()"
                    class="resetBtn cancel-btn ws-noWrp py-0 ml-20 h-32"
                    variant="outline-primary">
                    删除
                </b-button>
                <b-button
                    @click="addNewMenuFun"
                    class="resetBtn ws-noWrp ml-20 h-32 py-0 d-flex align-items-center"
                    variant="primary">
                    <feather-icon icon="PlusIcon" size="18"/>
                    <span>新建菜单</span>
                </b-button>
            </template>
            <template slot="right" v-if="activeIndex === 1">
                <b-button
                    @click="$refs.Group.updateChannelFun()"
                    class="resetBtn cancel-btn py-0 h-32"
                    variant="outline-primary"
                >修改点餐渠道
                </b-button>
                <b-button
                    @click="$refs.Group.deleteFun()"
                    class="resetBtn cancel-btn ws-noWrp py-0 ml-20 h-32"
                    variant="outline-primary"
                >删除
                </b-button>
                <b-button
                    @click="addMenuGroupFun"
                    class="resetBtn ws-noWrp ml-20 h-32 py-0 d-flex align-items-center"
                    variant="primary">
                    <feather-icon icon="PlusIcon" size="18"/>
                    <span>新建菜单分组</span>
                </b-button>
            </template>
            <template slot="right" v-if="activeIndex === 2">
                <b-button
                    @click="$refs.Meal.editTaxFun()"
                    class="resetBtn cancel-btn py-0 h-32"
                    variant="outline-primary">
                    修改税
                </b-button>
                <b-button
                    @click="$refs.Meal.editDescriptionFun()"
                    class="resetBtn cancel-btn py-0 h-32 ml-20"
                    variant="outline-primary">
                    修改描述
                </b-button>
                <b-button
                    @click="$refs.Meal.deleteFun()"
                    class="resetBtn cancel-btn ws-noWrp py-0 ml-20 h-32"
                    variant="outline-primary"
                >删除
                </b-button>
                <b-button
                    @click="addMealFun"
                    class="resetBtn ws-noWrp ml-20 h-32 py-0 d-flex align-items-center"
                    variant="primary">
                    <span>新建餐品</span>
                </b-button>
            </template>
            <template slot="right" v-if="activeIndex === 3">
                <b-button
                    @click="$refs.Charging.deleteFun()"
                    class="resetBtn cancel-btn ws-noWrp py-0 ml-20 h-32"
                    variant="outline-primary"
                >删除
                </b-button>
                <b-button
                    @click="addChargingFun"
                    class="resetBtn ws-noWrp ml-20 h-32 py-0 d-flex align-items-center"
                    variant="primary">
                    <feather-icon icon="PlusIcon" size="18"/>
                    <span>新建口味加料库</span>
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
            ImportExportPopup
        },
        data() {
            return {
                tabArr: [
                    {text: '菜单'},
                    {text: '菜单分组'},
                    {text: '餐品'},
                    {text: '口味加料库'}
                ],
                activeIndex: 0
            }
        },
        created() {
            this.activeIndex = this.$route.params?.tabIndex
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
            }
        }
    }

</script>

<style lang="scss" scoped>
    .h-32 {
        height: 32px;
    }
</style>
