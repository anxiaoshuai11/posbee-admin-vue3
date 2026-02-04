<template>
    <Modal v-model="visible" :title="$t('moveItem')" size="lg" :confirm-text="$t('confirmBtn')" @confirm="submitFun" @cancel="visible = false">
        <b-row class="d-flex justify-content-center align-items-center py-40">
            <b-col lg="9" md="10" sm="12">
                <div class="mealWrp" v-html="langReplaceColor($t('selectMealNum'), String(mealIds.length))"></div>
                <el-divider></el-divider>
                <b-row class="mt-40">
                    <b-col lg="12" md="12" sm="12">
                        <div class="mb-8">{{ $t('moveTo') }}</div>
                        <div class="d-flex justify-content-between">
                            <v-select
                                v-model="selectMenu"
                                :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                                :options="tabList"
                                :placeholder="$t('selectMenu')"
                                :clearable="false"
                                label="name"
                                @option:selecting="selectedMenuFun"
                                style="width: 26%"
                            ></v-select>
                            <v-select
                                v-model="group"
                                :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                                :options="groupOption"
                                :placeholder="$t('placeholder.selectGroup')"
                                :clearable="false"
                                label="name"
                                :selectable="(option) => !option.disabled"
                                @option:selecting="selectedOptionFun"
                                style="width: 70%"
                            >
                                <template #option="{ name, level }">
                                    <span :class="optionClassFun(level)">{{ name }}</span>
                                </template>
                            </v-select>
                        </div>
                    </b-col>
                </b-row>
            </b-col>
        </b-row>
    </Modal>
</template>

<script>
import { menu_others_list, meal_others_move } from '@/api/modules/product';
import { mapState } from 'vuex';

export default {
    props: {
        meals: {
            type: Array,
            default: () => []
        }
    },
    data() {
        this.imageEmpty = require('@/assets/image/common/image-empty.png');
        return {
            visible: false,
            selectMenu: null,
            group: null,
            menuGroupList: [],
            //保存旧的已选中的数据
            oldGroup: null,
            groupOption: []
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        ...mapState('menuList', ['tabList', 'activeMenuId', 'activeGroupId', 'menuType']),
        ...mapState('mealList', ['selectedMeals', 'mealIds'])
    },
    watch: {
        async visible(newVal) {
            if (!newVal) {
                return;
            }
            this.selectMenu = this.tabList.find((item) => item.id === this.activeMenuId);
            await this.getGroupList();
            this.group = this.oldGroup = this.groupOption.find((item) => item.menuId === this.activeGroupId);
        },
        groupOption: {
            handler(newVal) {
                newVal.map((item) => {
                    if (item.childMenuList?.length) {
                        item.disabled = true;
                    }
                });
            },
            deep: true
        }
    },
    methods: {
        //获取菜单列表
        async getGroupList() {
            this.groupOption = [];
            const params = {
                merchantId: this.merchantDetail.merchantId,
                menuType: this.menuType, //1店内菜单 2店内菜单LH 3线上菜单 4线上LH
                name: '', //分组名称
                mealName: '', //餐品名称
                pid: this.selectMenu.id
            };
            let res = await menu_others_list(params);
            this.setGroupOption(res);
        },
        submitFun({ showSubmitLoading }) {
            if (this.$permissionIntercept(this.$route.name)) return;
            if (!this.group) {
                this.$message.error(this.$t('placeholder.selectGroup'));
                return;
            }
            showSubmitLoading(true);
            meal_others_move({
                mealIds: this.mealIds,
                menuType: this.menuType,
                menuId: this.group.menuId,
                oldMenuId: this.activeGroupId,
                toMenuId: this.selectMenu.id,
                merchantId: this.merchantDetail.merchantId
            })
                .then((res) => {
                    const currentMenuId = this.activeMenuId;
                    if (currentMenuId === this.selectMenu.id) {
                        this.$store.commit('menuList/SET_ACTIVE_GROUP_ID', this.group.menuId);
                        //更新分组名称
                        if (this.group?.name) {
                            this.$store.commit('mealList/SET_SELECTED_MENU_NAME', this.group.name);
                        }

                        //保存查询参数修改
                        this.$store.commit('mealList/SET_SEARCH_PARAMS', {
                            menuId: this.group.menuId,
                            pagination: {
                                pageSize: 25,
                                pageNum: 1
                            },
                            orders: [
                                { column: 'sort', asc: true },
                                { column: 'id', asc: true }
                            ]
                        });
                        this.$store.dispatch('menuList/getGroupsList');
                        this.$store.dispatch('mealList/getMealList');
                    } else {
                        this.$store.commit('menuList/SET_ACTIVE_MENU_ID', this.selectMenu.id);
                        this.$store.commit('menuList/SET_MOVED_GROUP_ID', this.group.menuId);
                    }
                    this.visible = false;
                    this.$message.success();
                })
                .finally(() => {
                    showSubmitLoading(false);
                });
        },
        selectedMenuFun() {
            this.$nextTick(() => {
                this.group = null;
                this.getGroupList();
            });
        },
        //树形转扁平
        setGroupOption(arr) {
            arr.map((item) => {
                if (item.groupType !== 2) {
                    this.groupOption.push(item);
                }
                if (item.childMenuList?.length) {
                    this.setGroupOption(item.childMenuList);
                }
            });
        },
        getMinMaxPrice(item) {
            const list = item?.mealSpecificationList;
            if (list?.length === 0) {
                return '--';
            } else if (list?.length === 1) {
                return `$${list[0].price / 100}`;
            } else if (list?.length > 1) {
                let prices = list?.map((item) => item.price);
                let minPrice = Math.min(...prices);
                let maxPrice = Math.max(...prices);
                if (minPrice === maxPrice) {
                    return `$${minPrice / 100}`;
                } else {
                    return `$${this.langReplace(this.$t('priceStartingFrom'), [Number(minPrice) / 100])}`;
                }
            }
        },
        optionClassFun(level) {
            if (level === 1) {
                return 'pl-20';
            }
            if (level === 2) {
                return 'pl-40';
            }
            return '';
        },
        selectedOptionFun(val) {
            this.$nextTick(() => {
                if (val.level === 0) {
                    this.group = JSON.parse(JSON.stringify(this.oldGroup));
                } else {
                    this.oldGroup = JSON.parse(JSON.stringify(this.group));
                }
            });
        }
    }
};
</script>

<style lang="scss">
.mealWrp {
    width: 100%;
}
.internal-text {
    margin: 0 10px;
    font-weight: bold;
}
</style>
