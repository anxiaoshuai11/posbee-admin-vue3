<template>
    <Modal v-model="visible" :title="$t('selectMeal')" :cancel-text="$t('cancel')" @confirm="confirm" @cancel="close" body-class="custom-modal-body">
        <div v-loading="loading">
            <!-- 搜索框 -->
            <SelectSearchBox v-model="searchText" :placeholder="$t('placeholder.inputMealName')" @keydownEnter="search"></SelectSearchBox>
            <!-- 分类列表 -->
            <div class="d-flex">
                <!-- <OptionList :list="groups" :checkedItems="menuList" :is-count="isCount" @click="optionClick" @change="optionChange"></OptionList> -->
                <MenuGroup ref="menuGroup" :type="type" :list="groups" :selectedList="menuList" @click="optionClick"></MenuGroup>
                <!-- 餐品列表 -->
                <SelectableMealGrid
                    ref="SelectableMealGrid"
                    style="flex: 1"
                    :table-columns="tableColumns"
                    :grouping-data="meals"
                    :table-data="menuList"
                    :loading="tableLoading"
                    @change="tableDataChange"
                    @checkAll="checkAllMeal"
                ></SelectableMealGrid>
            </div>
            <!-- 已勾选列表 -->
            <SelectedItemsDisplay :list="menuList" @change="tableDataChange" @empty="empty"></SelectedItemsDisplay>
            <div class="toasts" v-if="isShowToast">
                {{ $t('tipGroupInPrint') }}
            </div>
        </div>
    </Modal>
</template>

<script>
import SelectMealTable from '@/views/product/components/SelectMealTable.vue';
import { menu_others_list, meal_others_change_list, menu_others_menu_all_list } from '@/api/modules/product';
import { mapState } from 'vuex';
import { findMinMaxByKey } from '@/utils/tools';
import SelectableMealGrid from '@/views/product/charging/components/SelectableMealGrid.vue';
import MultiLevelCategoryGrid from '@/views/product/charging/components/MultiLevelCategoryGrid.vue';
import SelectSearchBox from '@/views/printer/components/SelectSearchBox.vue';
import SelectedItemsDisplay from '@/views/printer/components/SelectedItemsDisplay.vue';
import OptionList from '@/views/product/charging/components/OptionList.vue';
import MenuGroup from '@/views/product/charging/components/MenuGroup.vue';

export default {
    components: {
        OptionList,
        SelectedItemsDisplay,
        SelectSearchBox,
        MultiLevelCategoryGrid,
        SelectableMealGrid,
        SelectMealTable,
        MenuGroup
    },
    props: {
        // 菜单类别 1 店内菜单 2 店内菜单LH 3 线上菜单 4 线上LH
        menuType: {
            type: Number,
            default: 1
        },
        // 是否包含删除数据
        isContainDel: {
            type: Boolean,
            default: false
        },
        // 表格显示行
        tableColumns: {
            type: Array,
            default: function () {
                return [
                    { key: 'check', label: '' },
                    { key: 'name', label: this.$t('mealName') },
                    { key: 'price', label: this.$t('cost') },
                    { key: 'paths', label: this.$t('menuOrGroupMembership') }
                ];
            }
        },
        isCount: {
            type: Boolean,
            default: false
        },
        type: {
            type: String,
            defaut: ''
        },
        showMealGroupingList: {
            type: Array,
            default: () => []
        }
    },
    created() {
        if (this.type == 'specification') {
            this.tableColumns = [
                { key: 'check', label: '' },
                { key: 'name', label: this.$t('mealName') },
                { key: 'specification', label: this.$t('specification') },
                { key: 'paths', label: this.$t('menuOrGroupMembership') }
            ];
        }
    },
    data() {
        return {
            visible: false,
            // 搜索框文字
            searchText: '',
            activeGroup: 'all',
            // 菜单分组id
            menuId: null,
            groups: [],
            // 餐品列表
            meals: [],
            // 当前选中的餐品列表
            menuList: [],
            // 弹框加载
            loading: false,
            // 表格列表加载
            tableLoading: false,
            // 全部餐品列表
            allMealList: []
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        showClearIcon() {
            return this.searchText.length;
        },
        // 价格的key
        priceKey() {
            return this.menuType === 1 ? 'price' : 'priceLh';
        },
        isShowToast() {
            let num = 0;
            this.menuList.map((item) => {
                this.showMealGroupingList.map((target) => {
                    const data = target.childMenuList.filter((obj) => obj.id == item.menuId);
                    if (data.length) {
                        num++;
                    }
                });
            });
            return num != 0;
        }
    },
    methods: {
        // 确认事件
        confirm() {
            this.$emit('confirm', this.menuList);
            this.close();
        },
        // 打开弹框
        async open(mealList = [], isInitAllCheck = true) {
            this.loading = true;
            this.visible = true;
            try {
                const [res1, res2] = await Promise.allSettled([this.getMenuOthersList(), this.getMealOthersChangeList()]);
                // 保存全部餐品数据
                this.allMealList = this.handleMeal(res2.value);

                // 传入的已选列表大于0 或 取消初始化全选
                if (mealList.length > 0 || !isInitAllCheck) {
                    // 赋值分类列表
                    this.groups = this.setInitialCheckAll(res1.value, false);

                    this.menuList = mealList.map((item) => ({
                        ...item,
                        check: true
                    }));
                    // 处理已经勾选餐品的分类列表
                    this.menuList.forEach((item) => {
                        this.updateGroups(this.menuList, item);
                    });
                } else {
                    this.menuList = this.meals;
                    // 初始化全选分类
                    this.groups = this.setInitialCheckAll(res1.value);

                    this.updateGroups(this.menuList);
                }
                console.log(this.menuList);
            } catch (error) {
                console.log(error);
            } finally {
                this.loading = false;
            }
        },
        close() {
            // 重置分组选中为全部
            this.$refs.menuGroup.resetActive();
            this.menuId = null;
            this.searchText = '';
            this.visible = false;
        },
        // 获取分组列表数据
        async getMenuOthersList() {
            try {
                const data = {
                    menuType: this.menuType,
                    merchantId: this.merchantDetail.merchantId,
                    isContainDel: this.isContainDel
                };
                return await menu_others_menu_all_list(data);
            } catch (error) {
                console.log(error);
            }
        },
        // 根据菜单分类获取餐品列表
        async getMealOthersChangeList() {
            try {
                const data = {
                    menuId: this.menuId,
                    mealName: this.searchText,
                    menuType: this.menuType,
                    merchantId: this.merchantDetail.merchantId,
                    isContainDel: this.isContainDel
                };
                const res = await meal_others_change_list(data);
                const realData = res.filter((item) => item.mealSpecificationList);
                this.meals = this.handleMeal(realData);
                return res;
            } catch (error) {
                console.log(error);
            }
        },
        // 设置初始全选状态
        setInitialCheckAll(list, check = true) {
            return list.map((item) => {
                item.show = true;
                if (this.isChild(item)) {
                    item.childMenuList = item.childMenuList.map((val) => {
                        val.show = true;
                        return val;
                    });
                }
                return item;
            });
        },
        // 全选餐品事件
        checkAllMeal(check, list) {
            this.groups = this.setInitialCheckAll(this.groups, check);

            // 判断是否选择分组
            // if (this.menuId) {
            // 使用map保存已经选中的餐品列表
            const mealMap = new Map();
            this.menuList.forEach((item) => {
                mealMap.set(item.id, item);
            });
            // 判断这次是全选还是取消全选
            this.meals.forEach((item) => {
                // 选中则添加进入map，取消选中就从map中删除
                check ? mealMap.set(item.id, item) : mealMap.delete(item.id);
            });
            // 更新选中的餐品列表
            this.menuList = Array.from(mealMap.values());
            // } else {
            //     // 没有选择分组直接使用传入的列表数据
            //     this.menuList = list;
            // }
        },
        // 根据规格拆分
        dealMealForSpec(meal) {
            let meals = [];
            // 处理规格拆分
            meal.map((item) => {
                // 多规格取多规格对应的项
                if (item.mealSpecificationList && item.mealSpecificationList?.length > 1) {
                    item.mealSpecificationList?.map((spec, index) => {
                        meals.push({ ...item, specification: spec.name, id: spec.id });
                    });
                } else {
                    // 单规格取第一个
                    meals.push({ ...item, id: item.mealSpecificationList[0].id });
                }
            });
            return meals;
        },
        // 处理菜单列表选中
        handleMeal(meal) {
            if (this.type == 'specification') {
                let meals = this.dealMealForSpec(meal);
                return meals.map((item) => {
                    return {
                        ...item,
                        check: true,
                        paths: item.paths[0]?.join('/') ?? ''
                    };
                });
            }
            return meal.map((item) => {
                // 处理价格和规格
                const { price, specification } = this.handlePriceAndSpecification(item, this.priceKey);

                return {
                    ...item,
                    price,
                    specification,
                    id: item.mealId,
                    check: true,
                    paths: item.paths[0]?.join('/') ?? ''
                };
            });
        },
        // 处理价格和规格
        handlePriceAndSpecification(item, priceKey) {
            let specification = item.mealSpecificationList?.map((spec) => spec.name).join('');
            // 如果只有一个规格，则直接使用单个规格的价格
            let price = item.mealSpecificationList?.map((item) => `$${Number(item[priceKey]) / 100}`).join('');

            if (item.mealSpecificationList?.length > 1) {
                // 如果有多个规格，则找出最小值和最大值的价格
                const result = findMinMaxByKey(item.mealSpecificationList, priceKey);
                const sum = Number(result.min[priceKey]) / 100;
                price = `$${this.langReplace(this.$t('priceStartingFrom'), String(sum))}`;
                specification = `${result.min.name} ~ ${result.max.name}`;
            }

            return { price, specification };
        },
        activeAllGroup() {
            this.menuId = null;
        },
        // 清空选中菜品
        empty() {
            this.$refs.SelectableMealGrid.checkAllChange(false);
        },
        search() {
            this.tableLoading = true;
            this.getMealOthersChangeList().finally(() => {
                this.tableLoading = false;
            });
        },
        // 分类选项点击事件
        optionClick(menuId) {
            this.menuId = menuId;
            this.tableLoading = true;
            this.getMealOthersChangeList().finally(() => {
                this.tableLoading = false;
            });
        },
        // 分类多选框改变事件
        optionChange(check, value, index, child) {
            this.groups.splice(index, 1, value);
            let menuIds = [];
            if (this.isChild(value)) {
                menuIds = child ? child.map((item) => item.menuId) : value.childMenuList.map((item) => item.menuId);
            } else {
                menuIds.push(value.menuId);
            }

            // 从全部数据中筛选出当前选中或取消的餐品
            const currentArr = this.allMealList
                // 筛选出分类下的餐品
                .filter((item) => menuIds.includes(item.menuId))
                // 将分类下的餐品选中状态同步
                .map((item) => {
                    item.check = check;
                    return item;
                });

            // 将分类id组成一个新的数组
            const filterIdArr = currentArr.map((item) => item.menuId);
            // 筛选出已选中列表中不是当前分类下的餐品
            const filterCheck = this.menuList.filter((item) => !filterIdArr.includes(item.menuId));
            // 合并筛选出的餐品并筛选出选中餐品
            this.menuList = filterCheck.concat(currentArr).filter((item) => item.check);
        },
        // 更新分类选中
        updateGroups(list, changeItem) {
            const menuIdList = list.filter((item) => item.check).map((item) => item.menuId);
            // 如果全部取消勾选
            if (menuIdList.length === 0) {
                this.checkAllMeal(false, []);
                return;
            }

            this.groups = this.groups.map((item) => {
                // 判断是否有子分组
                if (this.isChild(item)) {
                    // 处理子分组勾选状态
                    item.childMenuList = item.childMenuList.map((child) => {
                        // 改变项存在并且未匹配直接返回
                        if (changeItem && !this.changeItemIsMatching(changeItem, child)) {
                            return child;
                        }

                        const num = menuIdList.filter((menuId) => menuId === child.menuId).length;
                        child.check = num === child.mealNum;
                        child.ind = !child.check && num > 0 && num < child.mealNum;

                        return child;
                    });

                    // 根据子分组勾选状态处理父级的勾选状态
                    item.check = item.childMenuList.every((child) => child.check);
                    item.ind = !item.check && item.childMenuList.some((item) => item.check || item.ind);
                } else {
                    if (changeItem && !this.changeItemIsMatching(changeItem, item)) {
                        return item;
                    }

                    // 没有子分组，直接处理父级勾选状态
                    const num = menuIdList.filter((menuId) => menuId === item.menuId).length;
                    // 更新选中状态
                    item.check = num === item.mealNum;
                    item.ind = !item.check && num > 0 && num < item.mealNum;
                }

                return item;
            });
        },
        // 改变项是否匹配对应分类
        changeItemIsMatching(changeItem, groups) {
            return changeItem.menuId === groups.menuId;
        },
        // 餐品列表勾选发生改变
        tableDataChange(list, changeItem) {
            // 找到改变项在选中列表中的索引
            const index = this.menuList.findIndex((item) => item.id === changeItem.id);

            // 找到相同的餐品就删除
            if (index !== -1) {
                this.menuList.splice(index, 1);
            } else {
                // 没有找到相同的餐品,那么就添加
                this.menuList.push(changeItem);
            }

            // 更新分组状态
            this.updateGroups(this.menuList, changeItem);
        },
        // 是否有子级
        isChild(Object) {
            return Object.childMenuList && Object.childMenuList.length > 0;
        }
    }
};
</script>

<style lang="scss" scoped>
.toasts {
    background-color: #fef9ee;
    line-height: 40px;
    text-align: center;
}
</style>
