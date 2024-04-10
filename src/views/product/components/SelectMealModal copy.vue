<template>
    <Modal v-model="visible" :title="$t('selectMeal')" :cancel-text="$t('cancel')" @confirm="submitFun" @cancel="close" modalClass="modal-class2" body-class="custom-modal-body">
        <div v-loading="loading">
            <b-input-group size="lg" class="meal-search-input input-group-merge">
                <b-input-group-prepend is-text>
                    <feather-icon icon="SearchIcon" size="20" style="color: #9a9a9a" />
                </b-input-group-prepend>
                <b-form-input v-model="mealName" class="custom-input" @keyup.enter="searchFun" :placeholder="$t('placeholder.mealNameSearch')" />
                <b-input-group-append v-if="showClearIcon" is-text>
                    <feather-icon icon="XCircleIcon" size="20" class="cursor-pointer" @click="mealName = ''" style="color: #9a9a9a" />
                </b-input-group-append>
            </b-input-group>
            <div class="d-flex">
                <div class="menus">
                    <div :class="activeGroup === 'all' && 'active-group-item'" class="w-100 cursor-pointer" @click="activeAllGroup">
                        <div class="menus-item d-flex justify-content-between">
                            <div class="d-flex w-100 align-items-center justify-content-between">
                                <div style="font-weight: bold">{{$t('allClass')}}</div>
                            </div>
                        </div>
                    </div>
                    <vue-perfect-scrollbar id="group-body">
                        <div v-for="menu in menus" :key="menu.id">
                            <div :class="
                                activeGroup === menu.id &&
                                'active-group-item'
                            " class="w-100 cursor-pointer" @click="activeGroupFun(menu)">
                                <div class="menus-item d-flex justify-content-between">
                                    <div class="d-flex w-100 align-items-center justify-content-between">
                                        <div class="d-flex">
                                            {{ menu.name }}
                                            <span style="color: #695aff;margin-left: 4px;">
                                                ({{ countMealStats(menu).selectedMeals }}/{{ countMealStats(menu).totalMeals }})
                                            </span>
                                        </div>
                                        <div v-if="menu.childMenuList.length" class="triangle" :class="menu.expand && 'triangle-expand'" @click.stop="menu.expand = !menu.expand" />
                                    </div>
                                </div>
                            </div>
                            <div v-show="menu.expand" v-for="group in menu.childMenuList" :key="group.menuId">
                                <div :class="
                                    activeGroup === group.menuId &&
                                    'active-group-item'
                                " class="w-100 cursor-pointer" @click="activeGroupFun(group)" v-if="group.groupType !== 2">
                                    <div class="menus-group-item d-flex justify-content-between" :style="{
                                        backgroundColor:
                                            activeGroup === group.menuId
                                                ? 'transparent'
                                                : '#FAFAFA',
                                    }">
                                        <div class="d-flex w-100 align-items-center justify-content-between">
                                            <div class="d-flex">
                                                {{ group.name }}
                                                <span style="color: #695aff;margin-left: 4px;">
                                                    ({{ countMealStats(group).selectedMeals }}/{{ countMealStats(group).totalMeals }})
                                                </span>
                                            </div>
                                            <div v-if="group.childMenuList.length" class="triangle" :class="group.expand && 'triangle-expand'" @click.stop="group.expand = !group.expand" />
                                        </div>
                                    </div>

                                </div>
                                <div v-show="group.expand" v-for="child in group.childMenuList" :key="child.menuId">
                                    <div :class="
                                    activeGroup === child.menuId &&
                                    'active-group-item'
                                " class="w-100 cursor-pointer" @click="activeGroupFun(child)">
                                        <div class="menus-child-item d-flex" :style="{
                                        backgroundColor:
                                            activeGroup === child.menuId
                                                ? 'transparent'
                                                : '#FAFAFA',
                                    }">
                                            {{ child.name }}
                                            <span style="color: #695aff; margin-left: 4px">
                                                ({{ countMealStats(child).selectedMeals }}/{{ countMealStats(child).totalMeals }})
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                        </div>
                    </vue-perfect-scrollbar>
                </div>
                <SelectMealTable ref="mealTable" :data-source="tableShowMmeals" :checked="mealChecked" @updateChecked="(val)=>mealChecked = val" />
            </div>
            <div class="select-area">
                <div class="w-100 mb-16 d-flex justify-content-between align-items-center">
                    <span style="font-size: 16px; font-weight: bold">{{$t('hasSelectedNum')}}({{ mealChecked.length }})</span>
                    <span class="cursor-pointer" style="color: #f96709" @click="mealChecked = []">{{$t('clear')}}</span>
                </div>
                <vue-perfect-scrollbar class="scroll">
                    <el-tag class="mr-1 mb-1" style="color: #4f4f4f" v-for="(meal) in selectMeals" :key="meal.mealId" closable effect="plain" @close="mealChecked = mealChecked.filter(check=>check!==meal.mealId)">
                        {{ meal.name }}
                    </el-tag>
                </vue-perfect-scrollbar>
            </div>
        </div>
    </Modal>
</template>

<script>
import { meal_others_change_list, menu_group_all_list, meal_to_menu_batch, meal_recommend_add_batch, meal_others_changed } from "@/api/modules/product";
import SelectMealTable from "@/views/product/components/SelectMealTable.vue";
import { mapState } from "vuex"

export default {
    components: { SelectMealTable },
    props: {
        propsMenuType: Number
    },
    data() {
        return {
            loading: false,
            visible: false,
            mealName: "",//搜索餐品名称
            activeGroup: "all",//当前选中的分组
            menus: [],//所有菜单
            allMeal: [],//所有关联餐品
            tableShowMmeals: [],//表格显示的餐品
            mealChecked: [],//所有选中餐品id集合
            selectedMeal: [],//进入弹窗前就已经有的餐品id集合
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        ...mapState('menuList', ['relatedMenuId', 'menuType', 'groupType', 'activeMenuId', 'activeGroupId']),
        showClearIcon() {
            return this.mealName.length;
        },
        //在本弹窗中选中的餐品
        selectMeals() {
            return this.allMeal.filter(meal => this.mealChecked.includes(meal.mealId))
        }
    },
    watch: {
        async visible(newVal) {
            if (newVal) {
                this.loading = true
                this.$store.commit('menuList/SET_RELATED_MENU_ID', null)
                await this.getMenuGroupList()
                await this.getRelatedMealList()
                await this.getSelectedMeal()
                this.loading = false
                this.$nextTick(() => {
                    this.addMealToMenu(this.menus)
                    if (this.selectedMeal.length) {//如果“已选择餐品”有数据
                        this.mealChecked = this.selectedMeal;//把已选择餐品的mealId集合赋值给mealChecked
                    } else {//如果“已选择餐品”没数据
                        this.initChecked();// 初始化复选框，默认全部选中
                    }
                    this.$nextTick(() => {
                        this.$refs.mealTable.tableChecked = true
                    })
                })
            }
        },
        //餐品勾选
        mealChecked: {
            handler(newVal) {
            },
        },
    },
    methods: {
        //获取菜单列表
        async getMenuGroupList() {
            const params = {
                merchantId: this.merchantDetail.merchantId,
                menuType: this.propsMenuType,//1店内菜单 2店内菜单LH 3线上菜单 4线上LH
                name: '',
                mealName: this.mealName,
                pid: this.activeMenuId
            }
            let res = await menu_group_all_list(params)
            this.menus = this.addProps(res, 0) || []
        },
        //获取关联餐品列表
        async getRelatedMealList() {
            const params = {
                mealName: this.mealName,
                menuId: this.relatedMenuId,
                menuType: this.propsMenuType,
                merchantId: this.merchantDetail.merchantId,
            }
            await meal_others_change_list(params).then((res) => {
                this.tableShowMmeals = res
                if (this.relatedMenuId === null && this.mealName === '') {
                    this.allMeal = res//保存所有餐品
                }
            })
        },
        //获取当前“已选择餐品”列表
        async getSelectedMeal() {
            let params = {
                menuType: this.menuType,
                merchantId: this.merchantDetail.merchantId,
            }
            if (this.groupType === 2) {
                params.menuType = 5
            }
            await meal_others_changed(params).then((res) => {
                this.selectedMeal = res.map(item => item.mealId)
            })
        },
        //搜索
        searchFun() {
            this.getMenuGroupList()
            this.getRelatedMealList()
        },
        //初始化分组全选
        initChecked() {
            this.mealChecked = this.allMeal.map((meal) => meal.mealId);//将所有关联餐品mealId集合赋值给mealChecked
        },
        //保存选择餐品
        submitFun() {
            let params = {
                mealIds: this.mealChecked,
                merchantId: this.merchantDetail.merchantId,
                menuType: this.menuType,//1店内菜单 2店内菜单LH 3线上菜单 4线上LH
            }
            if (this.groupType === 2) {
                params.menuId = this.activeGroupId
                params.menuType = 5
                meal_recommend_add_batch(params).then(() => {
                    this.$message.success()
                    this.$store.dispatch('menuList/getGroupsList')
                    this.$store.dispatch('mealList/getMealList')
                    this.close()
                })
            } else {
                meal_to_menu_batch(params).then(() => {
                    this.$message.success()
                    this.$store.dispatch('menuList/getGroupsList')
                    this.$store.dispatch('mealList/getMealList')
                    this.close()
                })
            }
        },
        activeAllGroup() {
            this.activeGroup = 'all';
            this.$store.commit('menuList/SET_RELATED_MENU_ID', null)
            this.getRelatedMealList()
        },
        activeGroupFun(groupInfo) {
            if (groupInfo.childMenuList && groupInfo.childMenuList.length) {
                groupInfo.expand = !groupInfo.expand;
                return;
            }
            this.activeGroup = groupInfo.menuId;
            this.$store.commit('menuList/SET_RELATED_MENU_ID', groupInfo.menuId)
            this.getRelatedMealList()
        },
        //递归给菜单添加餐品
        addMealToMenu(groups) {
            groups.map((group) => {
                let list = []
                this.allMeal.forEach((meal) => {
                    if (meal.menuId === group.menuId) {
                        list.push(meal.mealId)
                    }
                })
                group.mealIds = list
                if (group.childMenuList && group.childMenuList.length) {
                    this.addMealToMenu(group.childMenuList)
                }
            })
        },
        // 添加 expand 和 level 属性
        addProps(data, level) {
            if (!data) return;
            data.forEach(item => {
                item.expand = true; // 默认不展开
                item.level = level; // 设置当前级别
                // 如果有子菜单，递归调用 addProps 添加属性
                if (item.childMenuList && item.childMenuList.length > 0) {
                    this.addProps(item.childMenuList, level + 1);
                }
            });
            return data
        },
        // 定义一个函数，用于统计子级下餐品的总数和被选中的数量
        countMealStats(node) {
            let totalMeals = 0;
            let selectedMeals = 0;
            // 如果当前节点是叶子节点（没有子节点），直接返回
            if (!node.childMenuList || node.childMenuList.length === 0) {
                totalMeals = node.mealIds ? node.mealIds.length : 0;
                selectedMeals = node.mealIds ? node.mealIds.filter(id => this.mealChecked.includes(id)).length : 0;
            } else {
                // 如果当前节点有子节点，递归统计每个子节点的餐品总数和被选中的数量
                node.childMenuList.forEach(child => {
                    const childStats = this.countMealStats(child);
                    totalMeals += childStats.totalMeals;
                    selectedMeals += childStats.selectedMeals;
                });
            }
            // 返回当前节点的统计信息
            return { totalMeals, selectedMeals };
        },
        //关闭弹窗
        close() {
            this.mealChecked = [];
            this.mealName = ''
            this.visible = false
        }
    },
};
</script>

<style lang="scss" scoped>
.meal-search-input {
    .custom-input {
        border: none; /* 去除边框 */
        outline: none; /* 去除点击时的边框高亮效果 */
        box-shadow: none; /* 去除输入框的阴影效果 */
    }

    .custom-input:focus {
        border: none; /* 去除边框 */
        outline: none; /* 去除点击时的边框高亮效果 */
        box-shadow: none; /* 去除输入框的阴影效果 */
    }

    .input-group-prepend > .input-group-text {
        border: 1px solid transparent;
    }

    .input-group-append > .input-group-text {
        border: 1px solid transparent;
    }
}

.menus {
    width: 280px;
    display: flex;
    height: 375px;
    flex-flow: column;
    border-right: 1px solid #e6e6e6;

    .active-group-item {
        background-color: #6a59fc2f;
    }

    &-item {
        width: calc(100% - 12px);
        // height: 48px;
        margin-left: 12px;
        padding: 16px 12px 16px 0;
        border-bottom: 1px solid #e6e6e6;
    }

    &-group-item {
        width: calc(100% - 12px);
        // height: 48px;
        margin-left: 12px;
        padding: 16px 12px 16px 18px;
    }
    &-child-item {
        width: calc(100% - 12px);
        // height: 48px;
        margin-left: 12px;
        padding: 16px 12px 16px 36px;
    }
    .triangle {
        width: 0;
        height: 0;
        border-top: 5px solid transparent;
        border-bottom: 5px solid transparent;
        border-right: 8px solid #9a9a9a; /* 根据需要设置高度和颜色 */
    }

    .triangle-expand {
        transform: rotate(-90deg);
    }
}
.select-area {
    width: 100%;
    height: 160px;
    padding: 20px 18px;
    border-top: 1px solid #e6e6e6;
}
.scroll {
    height: 100px;
}
</style>
