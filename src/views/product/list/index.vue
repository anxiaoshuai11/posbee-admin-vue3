<template>
    <div class="w-100">
        <div class="w-100 d-flex justify-content-between">
            <SubTitle :title="$t('menuManageList')"></SubTitle>
            <div>
                <b-button size="md" variant="primary"
                    @click="ImportExport">{{ $t('importAndExport') }}
                </b-button>
                <b-button v-ripple.400="'rgba(255, 255, 255, 0.15)'" variant="danger" class="ml-20"
                    @click.stop="releaseFun">
                    <div>{{ $t('publishUpdate') }} <span>{{ publiceTime }}</span></div>
                </b-button>
            </div>
        </div>
        <div class="default-card">
            <Tab :tabArr.sync="tabArr" :activeIndex.sync="activeIndex" class="mt-1">
                <template slot="right" v-if="activeIndex === 0">
                    <div class="flex-row justify-content-end flex-nowrap">
                        <b-button @click="$refs.Menu.sortVisible = true" class="resetBtn cancel-btn py-0 h-32 d-lg-flex d-none align-items-center text-nowrap"
                            variant="outline-primary">
                            {{ $t('sortManager') }}
                        </b-button>
                        <b-button @click="deleteFun('Menu')" class="resetBtn cancel-btn ws-noWrp py-0 ml-20 h-32 d-lg-flex d-none align-items-center text-nowrap"
                            variant="outline-primary">
                            {{ $t('delete') }}
                        </b-button>
                        <b-button @click="addNewMenuFun" class="resetBtn ws-noWrp ml-20 h-32 py-0 d-flex align-items-center"
                            variant="primary">
                            <feather-icon icon="PlusIcon" size="18" />
                            <span>{{ $t('addNew') }}</span>
                        </b-button>
                        <b-dropdown right no-caret variant="outline-primary" size="sm" class="d-lg-none py-0 h-32 ml-8">
                            <template v-slot:button-content>
                                <feather-icon
                                    icon="ChevronDownIcon"
                                    size="16"
                                />
                            </template>
                            <b-dropdown-item @click="$refs.Menu.sortVisible = true">{{ $t('sortManager') }}</b-dropdown-item>
                            <b-dropdown-divider></b-dropdown-divider>
                            <b-dropdown-item @click="deleteFun('Menu')">{{ $t('delete') }}</b-dropdown-item>
                        </b-dropdown>
                    </div>
                </template>
                <template slot="right" v-if="activeIndex === 1">
                    <div class="flex-row justify-content-end flex-nowrap">
                        <b-button @click="updateChannelFun('Group')" class="resetBtn cancel-btn py-0 h-32 d-lg-flex d-none align-items-center text-nowrap"
                            variant="outline-primary">{{ $t('updateOrdering') }}
                        </b-button>
                        <b-button @click="deleteFun('Group')" class="resetBtn cancel-btn ws-noWrp py-0 ml-20 h-32 d-lg-flex d-none align-items-center text-nowrap"
                            variant="outline-primary">{{ $t('delete') }}
                        </b-button>
                        <b-button @click="addMenuGroupFun" class="resetBtn ws-noWrp ml-20 h-32 py-0 d-flex align-items-center d-lg-flex d-none"
                            variant="primary">
                            <feather-icon icon="PlusIcon" size="18" />
                            <span>{{ $t('addNewMenuGroup') }}</span>
                        </b-button>
                        <b-dropdown right no-caret variant="outline-primary" size="sm" class="d-lg-none py-0 h-32 ml-8">
                            <template v-slot:button-content>
                                <feather-icon
                                    icon="ChevronDownIcon"
                                    size="16"
                                />
                            </template>
                            <b-dropdown-item @click="updateChannelFun('Group')">{{ $t('updateOrdering') }}</b-dropdown-item>
                            <b-dropdown-divider></b-dropdown-divider>
                            <b-dropdown-item @click="deleteFun('Group')">{{ $t('delete') }}</b-dropdown-item>
                        </b-dropdown>
                    </div>
                </template>
                <template slot="right" v-if="activeIndex === 2">
                    <div class="flex-row justify-content-end flex-nowrap">
                        <b-button @click="editTaxFun('Meal')" class="resetBtn cancel-btn py-0 h-32 d-lg-flex d-none align-items-center text-nowrap"
                            variant="outline-primary">
                            {{ $t('taxChannge') }}
                        </b-button>
                        <b-button @click="editDescriptionFun('Meal')" class="resetBtn cancel-btn py-0 h-32 ml-20 d-lg-flex d-none align-items-center text-nowrap"
                            variant="outline-primary">
                            {{ $t('updateDes') }}
                        </b-button>
                        <b-button @click="deleteFun('Meal')" class="resetBtn cancel-btn ws-noWrp py-0 ml-20 h-32 d-lg-flex d-none align-items-center text-nowrap"
                            variant="outline-primary">{{ $t('delete') }}
                        </b-button>
                        <b-button @click="addMealFun" class="resetBtn ws-noWrp ml-20 h-32 py-0 d-flex align-items-center d-lg-flex d-none"
                            variant="primary">
                            <span>{{ $t('addNewMeal') }}</span>
                        </b-button>
                        <b-dropdown right no-caret variant="outline-primary" size="sm" class="d-lg-none py-0 h-32 ml-8">
                            <template v-slot:button-content>
                                <feather-icon
                                    icon="ChevronDownIcon"
                                    size="16"
                                />
                            </template>
                            <b-dropdown-item @click="editTaxFun('Meal')">{{ $t('taxChannge') }}</b-dropdown-item>
                            <b-dropdown-item @click="editDescriptionFun('Meal')">{{ $t('updateDes') }}</b-dropdown-item>
                            <b-dropdown-divider></b-dropdown-divider>
                            <b-dropdown-item @click="deleteFun('Meal')">{{ $t('delete') }}</b-dropdown-item>
                        </b-dropdown>
                    </div>
                </template>
                <template slot="right" v-if="activeIndex === 3">
                    <div class="flex-row justify-content-end flex-nowrap">
                        <b-button @click="deleteFun('Charging')" class="resetBtn cancel-btn ws-noWrp py-0 ml-20 h-32 d-lg-flex d-none align-items-center text-nowrap"
                            variant="outline-primary">{{ $t('delete') }}
                        </b-button>
                        <b-button @click="addChargingFun" class="resetBtn ws-noWrp ml-20 h-32 py-0 d-flex align-items-center d-lg-flex d-none"
                            variant="primary">
                            <feather-icon icon="PlusIcon" size="18" />
                            <span>{{ $t('addModifier') }}</span>
                        </b-button>
                        <b-dropdown right no-caret variant="outline-primary" size="sm" class="d-lg-none py-0 h-32 ml-8">
                            <template v-slot:button-content>
                                <feather-icon
                                    icon="ChevronDownIcon"
                                    size="16"
                                />
                            </template>
                            <b-dropdown-item @click="deleteFun('Charging')">{{ $t('delete') }}</b-dropdown-item>
                        </b-dropdown>
                    </div>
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
import { publish_updates_detail } from '@/api/modules/product'
import TaxPopup from '@/views/pay/tax-others/components/TaxPopup.vue'
import { formatAMPM } from '@/utils/time'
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
                { text: this.$t('menu') },
                { text: this.$t('menugroup') },
                { text: this.$t('meal') },
                { text: this.$t('charge') }
            ],
            activeIndex: 0,
            publiceTime: ''
        }
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
    },
    created() {
        this.activeIndex = this.$route.params?.tabIndex
    },
    mounted() {
        this.getPubilceTime()
        this.$bus.$on('updatePublishTime', this.getPubilceTime)
    },
    beforeDestroy() {
        this.$bus.$off('updatePublishTime')
    },
    methods: {
        // 进出口
        ImportExport() {
            if (this.$permissionIntercept(this.$route.name)) return;
            this.$refs.ImportExportPopup.visible = true
        },
        // 发布
        releaseFun() {
            if (this.$permissionIntercept(this.$route.name)) return;
            this.$refs.EffectiveDate.visible = true
        },
        // 删除 
        deleteFun(refName) {
            if (this.$permissionIntercept(this.$route.name)) return;
            this.$refs[refName].deleteFun()
        },
        updateChannelFun(refName) {
            if (this.$permissionIntercept(this.$route.name)) return;
            this.$refs[refName].updateChannelFun()
        },
        editTaxFun(refName) {
            if (this.$permissionIntercept(this.$route.name)) return;
            this.$refs[refName].editTaxFun()
        },
        editDescriptionFun(refName) {
            if (this.$permissionIntercept(this.$route.name)) return;
            this.$refs[refName].editDescriptionFun()
        },
        //新建菜单
        addNewMenuFun() {
            if (this.$permissionIntercept(this.$route.name)) return;
            this.$store.commit('menuList/SET_ACTION_POPUP', {
                visible: true
            })
        },
        //新建菜单分组
        addMenuGroupFun() {
            if (this.$permissionIntercept(this.$route.name)) return;
            this.$store.commit('groupList/SET_ACTION_POPUP', {
                visible: true
            })
        },
        addChargingFun() {
            if (this.$permissionIntercept(this.$route.name)) return;
            this.$store.commit('chargingList/SET_ACTION_POPUP', {
                visible: true
            })
        },
        addMealFun() {
            if (this.$permissionIntercept(this.$route.name)) return;
            this.$store.commit('mealList/SET_ACTION_POPUP', {
                visible: true
            })
        },
        //获取发布更新时间
        getPubilceTime() {
            publish_updates_detail(this.merchantDetail.merchantId).then(res => {
                if (res.publishTime) {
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
