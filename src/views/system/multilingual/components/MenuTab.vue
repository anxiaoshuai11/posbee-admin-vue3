<template>
    <div>
        <!-- search from -->
        <b-form class="px-40 pt-40">
            <b-row>
                <!--菜单名称-->
                <b-col cols="12" lg="3" md="4" v-show="meunTabIndex === 0">
                    <b-form-group label="菜单名称">
                        <b-form-input v-model="form.meunname" placeholder="请输入菜单名称" />
                    </b-form-group>
                </b-col>
                <!--菜单分组名称-->
                <b-col cols="12" lg="3" md="4" v-show="meunTabIndex === 1">
                    <b-form-group label="菜单分组名称">
                        <b-form-input v-model="form.menugroup" placeholder="请输入菜单分组名称" />
                    </b-form-group>
                </b-col>
                <!--餐品名称-->
                <b-col cols="12" lg="3" md="4" v-show="meunTabIndex === 2 || meunTabIndex === 3 || meunTabIndex === 4">
                    <b-form-group label="餐品名称">
                        <b-form-input v-model="form.mealname" placeholder="请输入餐品名称" />
                    </b-form-group>
                </b-col>
                <!--菜单名称 下拉框-->
                <b-col cols="12" lg="3" md="4" v-show="meunTabIndex === 2">
                    <b-form-group label="菜单">
                        <v-select :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" v-model="form.menuId"
                        label="name"  :options="menuOptions" class="w-100" placeholder="请选择菜单" />
                    </b-form-group>
                </b-col>
                <!--餐品描述-->
                <b-col cols="12" lg="3" md="4" v-show="meunTabIndex === 3">
                    <b-form-group label="餐品描述">
                        <b-form-input v-model="form.mealdes" placeholder="请输入餐品描述" />
                    </b-form-group>
                </b-col>
                <!--规格名称-->
                <b-col cols="12" lg="3" md="4" v-show="meunTabIndex === 4">
                    <b-form-group label="规格名称">
                        <b-form-input v-model="form.stratename" placeholder="请输入餐品规格" />
                    </b-form-group>
                </b-col>
                <!--口味加料库-->
                <b-col cols="12" lg="3" md="4" v-show="meunTabIndex === 5">
                    <b-form-group label="口味加料库名称">
                        <b-form-input v-model="form.chargename" placeholder="请输入口味加料库名称" />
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

        <Tab :tabArr.sync="tabArr" :activeIndex.sync="meunTabIndex" class="mt-3" @update:activeIndex="tabchange"></Tab>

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
export default {
    components: {
        MenuTableList,
        MealTableList,
        MealDesTabList,
        MealStrateTabList,
        MenuGroup,
        ChargingTabList
    },
    data() {
        return {
            form: {},
            tabArr: [
                { text: '菜单' },
                { text: '菜单分组' },
                { text: '餐品名称' },
                { text: '餐品描述' },
                { text: '餐品规格' },
                { text: '口味加料库' },
            ],
            meunTabIndex: 0,
            menuOptions: [],

        };
    },
    computed: {
        ...mapState('user', ['userInfo']),
    },
    mounted() {
        this.getAllMenuOptions()
    },
    methods: {
        queryList() {
            let curIndex = this.meunTabIndex
            if (curIndex === 0) {
                this.$refs.menutab.getList(this.form)
            } else if (curIndex === 1) {
                this.$refs.munugroup.getList(this.form)
            } else if (curIndex === 2) {
                this.$refs.mealtab.getList(this.form)
            } else if (curIndex === 3) {
                this.$refs.mealdes.getList(this.form)
            } else if (curIndex === 4) {
                this.$refs.mealstrate.getList(this.form)
            } else if (curIndex === 5) {
                this.$refs.changing.getList(this.form)
            }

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
        }



    }
}
</script>
