<template>
    <div>
        <!-- search from -->
        <b-form class="px-40 pt-40">
            <b-row>
                <!--菜单名称-->
                <b-col cols="12" lg="3" md="4" v-show="meunTabIndex === 0">
                    <b-form-group :label="$t('menuName')">
                        <b-form-input v-model="form.meunname" :placeholder="$t('placeholder.inputmenuName')" />
                    </b-form-group>
                </b-col>
                <!--菜单分组名称-->
                <b-col cols="12" lg="3" md="4" v-show="meunTabIndex === 1">
                    <b-form-group :label="$t('menugroupName')">
                        <b-form-input v-model="form.menugroup" :placeholder="$t('placeholder.inputmenugroupName')" />
                    </b-form-group>
                </b-col>
                <!--餐品名称-->
                <b-col cols="12" lg="3" md="4" v-show="meunTabIndex === 2 || meunTabIndex === 3 || meunTabIndex === 4">
                    <b-form-group :label="$t('mealName')">
                        <b-form-input v-model="form.mealname" :placeholder="$t('placeholder.inputMealName')" />
                    </b-form-group>
                </b-col>
                <!--菜单名称 下拉框-->
                <b-col cols="12" lg="3" md="4" v-show="meunTabIndex === 2">
                    <b-form-group :label="$t('menu')">
                        <v-select :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" v-model="form.menuId" label="name"
                            :options="menuOptions" class="w-100" :placeholder="$t('placeholder.selectmenu')" />
                    </b-form-group>
                </b-col>
                <!--餐品描述-->
                <b-col cols="12" lg="3" md="4" v-show="meunTabIndex === 3">
                    <b-form-group :label="$t('mealDes')">
                        <b-form-input v-model="form.mealdes" :placeholder="$t('placeholder.inputmealDes')" />
                    </b-form-group>
                </b-col>
                <!--规格名称-->
                <b-col cols="12" lg="3" md="4" v-show="meunTabIndex === 4">
                    <b-form-group :label="$t('strateName')">
                        <b-form-input v-model="form.stratename" :placeholder="$t('placeholder.inputmealStrate')" />
                    </b-form-group>
                </b-col>
                <!--口味加料库-->
                <b-col cols="12" lg="3" md="4" v-show="meunTabIndex === 5">
                    <b-form-group :label="$t('chargeName')">
                        <b-form-input v-model="form.chargename" :placeholder="$t('placeholder.inputchargeName')" />
                    </b-form-group>
                </b-col>

                <b-col cols="12" lg="3" md="4" class="d-flex align-items-center mt-1">
                    <!--查询-->
                    <b-button variant="primary" class="w-94" @click="queryList">
                        {{ $t('query') }}
                    </b-button>
                    <!--重置-->
                    <b-button class="resetBtn w-94 cancel-btn ml-20" @click="resetForm" variant="outline-primary">
                        {{ $t('reset') }}
                    </b-button>
                </b-col>
            </b-row>
        </b-form>

        <!-- <TabButton :tabArr.sync="tabArr" :activeIndex.sync="meunTabIndex" class="mt-3" @update:activeIndex="tabchange"></TabButton> -->
        <TabButtonDark :tab-data="tabArr" :active-index="meunTabIndex" class="mt-2" @change="changeTab"
            @update:activeIndex="tabchange" />
        <!-- <el-tabs v-model="meunTabIndex" type="card" @tab-click="changeTab" class="mt-2 pl-2">
            <el-tab-pane :label="this.$t('menu')" name="0">
                <MenuTableList ref="menutab"></MenuTableList>
            </el-tab-pane>
            <el-tab-pane :label="this.$t('menugroup')" name="1">
                <MenuGroup ref="munugroup"></MenuGroup>
            </el-tab-pane>
            <el-tab-pane :label="this.$t('mealName')" name="2">
                <MealTableList ref="mealtab"></MealTableList>
            </el-tab-pane>
            <el-tab-pane :label="this.$t('mealDes')" name="3">
                <MealDesTabList ref="mealdes"></MealDesTabList>
            </el-tab-pane>
            <el-tab-pane :label="this.$t('mealStrate')" name="4">
                <MealStrateTabList ref="mealstrate"></MealStrateTabList>
            </el-tab-pane>
            <el-tab-pane :label="this.$t('charge')" name="5">
                <ChargingTabList ref="changing"></ChargingTabList>
            </el-tab-pane>
        </el-tabs> -->

        <!-- 菜单-->
        <MenuTableList ref="menutab" v-if="meunTabIndex === 0"></MenuTableList>
        <!-- 菜单分组 -->
        <MenuGroup ref="munugroup" v-if="meunTabIndex === 1"></MenuGroup>
        <!-- 餐品语言 -->
        <MealTableList ref="mealtab" v-if="meunTabIndex === 2"></MealTableList>
        <!-- 餐品描述 -->
        <MealDesTabList ref="mealdes" v-if="meunTabIndex === 3"></MealDesTabList>
        <!-- 餐品规格 -->
        <MealStrateTabList ref="mealstrate" v-if="meunTabIndex === 4"></MealStrateTabList>
        <!-- 口味加料库 -->
        <ChargingTabList ref="changing" v-if="meunTabIndex === 5"></ChargingTabList>

    </div>
</template>

<script>
import { menu_parents } from '@/api/modules/product'
import MenuTableList from "./TableStyle01.vue"
import MenuGroup from "./MenuGroup.vue"
import MealTableList from './MealTab.vue'
import MealDesTabList from './MealDesTab.vue'
import MealStrateTabList from './MealStrategyTab.vue'
import ChargingTabList from './ChargingTab.vue'
import { mapState } from 'vuex'
import TabButtonDark from '@/components/TabButtonDark/TabButtonDark.vue'
export default {
    components: {
        MenuTableList,
        MealTableList,
        MealDesTabList,
        MealStrateTabList,
        MenuGroup,
        ChargingTabList,
        TabButtonDark
    },
    data() {
        return {
            form: {},
            tabArr: [
                { title: this.$t('menu'), value: '0' },
                { title: this.$t('menugroup'), value: '1' },
                { title: this.$t('mealName'), value: '2' },
                { title: this.$t('mealDes'), value: '3' },
                { title: this.$t('mealStrate'), value: '4' },
                { title: this.$t('charge'), value: '5' },
            ],
            meunTabIndex: 0,
            menuOptions: [],

        };
    },
    computed: {
        ...mapState('user', ['userInfo']),
        ...mapState('system', ['queryParams']),
    },
    mounted() {
        this.getAllMenuOptions()
    },
    methods: {
        queryList() {
            let curIndex = this.meunTabIndex
            this.$store.commit('system/SET_QUERYPARAMS', this.form)
            this.$bus.$emit('queryList')

        },
        getAllMenuOptions() {
            let data = {
                merchantId: this.userInfo.merchantId
            }
            menu_parents(data).then(res => {
                this.menuOptions = res
            })
        },
        resetForm() {
            this.form = {}
        },
        tabchange() {
            this.form = {}
            this.$store.commit('system/SET_QUERYPARAMS', {})
        },
        changeTab(val) {
            this.meunTabIndex = val
            console.log(this.meunTabIndex, 'this.meunTabIndex');
        },



    }
}
</script>
