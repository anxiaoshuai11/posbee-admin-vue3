<template>
    <Modal v-model="visible" :title="$t('relatedItems')" :cancel-text="$t('cancel')" @confirm="confirm" @cancel="close" body-class="custom-modal-body">
        <div v-loading="loading">
            <!-- 搜索框 -->
            <SelectSearchBox v-model="searchText" :placeholder="$t('placeholder.itemNamePosKitchenNameSearch')" @keydownEnter="search"></SelectSearchBox>
            <!-- 分类列表 -->
            <div class="d-flex">
                <OptionList :list="groups" :checkedItems="filterMeals" :is-count="isCount" :isCountTotal="true" @click="optionClick" @change="optionChange"></OptionList>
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
            <SelectedItemsDisplay :list="filterMeals" @change="selectedListChange" @empty="emptyList"></SelectedItemsDisplay>
        </div>
    </Modal>
</template>

<script>
import SelectMealTable from '@/views/product/components/SelectMealTable.vue';
import { menu_others_list, meal_others_change_list } from '@/api/modules/product';
import { mapState } from 'vuex';
import { findMinMaxByKey } from '@/utils/tools';
import SelectableMealGrid from '@/views/product/charging/components/SelectableMealGrid.vue';
import MultiLevelCategoryGrid from '@/views/product/charging/components/MultiLevelCategoryGrid.vue';
import SelectSearchBox from '@/views/printer/components/SelectSearchBox.vue';
import SelectedItemsDisplay from '@/views/printer/components/SelectedItemsDisplay.vue';
import OptionList from '@/views/product/charging/components/OptionList.vue';

export default {
    name: 'RelevancyMealModal',
    components: {
        OptionList,
        SelectedItemsDisplay,
        SelectSearchBox,
        MultiLevelCategoryGrid,
        SelectableMealGrid,
        SelectMealTable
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
                    // { key: 'specification', label: this.$t('specification') },
                    { key: 'price', label: this.$t('cost') },
                    { key: 'paths', label: this.$t('menuOrGroupMembership') }
                ];
            }
        },
        isCount: {
            type: Boolean,
            default: false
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
            meals: [],
            // 当前选中的餐品列表
            menuList: [],
            // 弹框加载
            loading: false,
            // 表格列表加载
            tableLoading: false,
            // 全部餐品列表
            allMealList: [],
            // 原始餐品列表数据
            originMealList: []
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
        // 筛选后的餐品
        filterMeals() {
            const mealMap = new Map();
            if (this.menuList.length === 0) return [];
            this.menuList.forEach((item) => {
                if (mealMap.has(item.mealId)) {
                } else {
                    mealMap.set(item.mealId, item);
                }
            });
            return Array.from(mealMap.values());
        }
    },
    methods: {
        // 确认事件
        confirm() {
            // 创建map保存选中的餐品规格与餐品id
            const menuMap = new Map();
            this.menuList.forEach((item) => {
                if (menuMap.has(item.mealId)) {
                    const value = menuMap.get(item.mealId);
                    value.push(item.id);
                    menuMap.get(item.mealId, value);
                } else {
                    menuMap.set(item.mealId, [item.id]);
                }
            });
            // 筛选出选中的餐品
            const newList = this.originMealList
                .filter((item) => menuMap.has(item.mealId))
                .map((item) => {
                    /**
                     * 因为多规格对应多个不同的口味加料需求
                     * 将选中的餐品规格设置为true，没有选中则为false
                     * 将没有选中的口味加料移除
                     */
                    const ids = menuMap.get(item.mealId);
                    item.mealSpecificationList = item.mealSpecificationList
                        .map((spec) => {
                            if (ids.includes(spec.id)) {
                                spec.check = true;
                            } else {
                                spec.check = false;
                            }
                            return spec;
                        })
                        .filter((spec) => spec.check);
                    return item;
                });

            this.$emit('confirm', newList);
            this.close();
        },
        // 打开弹框
        async open(mealList = [], isInitAllCheck = true) {
            this.loading = true;
            this.visible = true;
            try {
                const [res1, res2] = await Promise.allSettled([this.getMenuOthersList(), this.getMealOthersChangeList()]);
                // 保存全部餐品数据
                this.allMealList = this.handleSpecification(res2.value);

                // 传入的已选列表大于0 或 取消初始化全选
                if (mealList.length > 0 || !isInitAllCheck) {
                    // 赋值分类列表
                    this.groups = this.setInitialCheckAll(res1.value, false);

                    this.menuList = this.handleSpecification(mealList);
                    // 处理已经勾选餐品的分类列表
                    this.menuList.forEach((item) => {
                        this.updateGroups(this.filterMeals, item);
                    });
                } else {
                    this.menuList = this.meals;
                    // 初始化全选分类
                    this.groups = this.setInitialCheckAll(res1.value);

                    this.updateGroups(this.filterMeals);
                }
            } catch (error) {
                console.log(error);
            } finally {
                this.loading = false;
            }
        },
        close() {
            // 重置分组id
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
                return await menu_others_list(data);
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
                // 保存一份原始的接口数据，用于确认事件中筛选出选中的规格
                if (this.menuId === null && this.searchText === '') {
                    this.originMealList = res;
                }
                // 对餐品列表进行处理，需要按照规格进行显示
                this.meals = this.handleSpecification(res);
                return res;
            } catch (error) {
                console.log(error);
            }
        },
        // 设置初始全选状态
        setInitialCheckAll(list, check = true) {
            return list.map((item) => {
                item.check = check;
                item.ind = false;
                if (this.isChild(item)) {
                    item.childMenuList = item.childMenuList.map((val) => {
                        val.check = check;
                        val.ind = false;
                        return val;
                    });
                }
                return item;
            });
        },
        // 全选餐品事件
        checkAllMeal(check, list) {
            // 选中全部分类
            if (this.menuId === null) {
                this.menuList = list;
                this.groups = this.setInitialCheckAll(this.groups, check);
                return;
            }

            if (check) {
                this.menuList.push(...list);
            } else {
                this.menuList = this.menuList.filter((item) => item.menuId !== this.menuId);
            }

            // 没有选中全部分类，单独选择了某个分组
            this.groups = this.groups.map((item) => {
                // 子级的id集合
                const childIds = this.isChild(item) ? item.childMenuList.map((child) => child.menuId) : [];
                // 不匹配直接返回
                if (item.menuId !== this.menuId && !childIds.includes(this.menuId)) {
                    return item;
                }
                // 有子级将子级筛选出来
                if (this.isChild(item)) {
                    // 如果子级只有一个那么直接修改子级的选中状态 并同步父级的选中状态 结束循环
                    if (item.childMenuList.length === 1) {
                        item.childMenuList.map((child) => ({ ...child, check }));
                        item.check = check;
                        return item;
                    }
                    // 找到选中的子级
                    item.childMenuList.map((child) => {
                        if (child.menuId === this.menuId) {
                            child.check = check;
                        }
                        return child;
                    });
                    // 选中子级的数量
                    const checkChild = item.childMenuList.filter((child) => child.check).length;
                    // 如果选中数量等于子级的数量代表子级已经全选
                    item.check = checkChild === item.childMenuList.length;
                    item.ind = item.childMenuList.length !== 0 && !item.check;
                } else {
                    // 没有子级直接修改选中状态
                    item.check = check;
                }
                return item;
            });
        },
        // 处理规格
        handleSpecification(meal) {
            const newMeal = [];
            meal.forEach((item) => {
                if (!Array.isArray(item.mealSpecificationList) || item.mealSpecificationList.length === 0) {
                    return;
                }
                item.mealSpecificationList.forEach((spec) => {
                    let price = spec.name ? Number(spec.price) / 100 + '/' + spec.name : Number(spec.price) / 100;
                    newMeal.push({
                        ...spec,
                        price,
                        mealId: item.mealId,
                        menuId: item.menuId,
                        name: item.name,
                        paths: item.paths[0]?.join('/') ?? '',
                        check: true
                    });
                });
            });
            return newMeal;
        },
        // 处理菜单列表选中
        handleMeal(meal) {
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
            let specification = item.mealSpecificationList.map((spec) => spec.name).join('');
            // 如果只有一个规格，则直接使用单个规格的价格
            let price = item.mealSpecificationList.map((item) => `$${Number(item[priceKey]) / 100}`).join('');

            if (item.mealSpecificationList.length > 1) {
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

            const newMenuList = [...this.menuList];
            // 找到相同的餐品就删除
            if (index !== -1) {
                newMenuList.splice(index, 1);
            } else {
                // 没有找到相同的餐品,那么就添加
                newMenuList.push(changeItem);
            }
            this.menuList = newMenuList;

            // 更新分组状态
            this.updateGroups(this.filterMeals, changeItem);
        },
        // 已选餐品发生改变
        selectedListChange(list, changeItem) {
            this.menuList = this.menuList.filter((item) => changeItem.mealId !== item.mealId);
            this.updateGroups(this.menuList, changeItem);
        },
        // 清空已选餐品
        emptyList() {
            this.menuList = [];
            this.updateGroups(this.filterMeals);
        },
        // 是否有子级
        isChild(Object) {
            return Object.childMenuList && Object.childMenuList.length > 0;
        }
    }
};
</script>

<style lang="scss" scoped></style>
