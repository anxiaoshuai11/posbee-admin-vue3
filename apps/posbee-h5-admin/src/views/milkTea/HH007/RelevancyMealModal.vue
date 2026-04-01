<template>
    <Modal :title="$t('relatedItems')" v-model="visible" :confirm-text="$t('confirmBtn')" :cancel-text="$t('cancel')" body-class="custom-modal-body" @confirm="confirm" @cancel="visible = false">
        <div v-loading="loading">
            <SelectSearchBox v-model="searchText" :placeholder="$t('placeholder.inputMealName')" @keydownEnter="search"></SelectSearchBox>
            <div class="d-flex">
                <div class="groups">
                    <div class="category-title" :class="{ active: activeCategory === 'all' }" @click="clickCategory('all')">
                        {{ $t('allCategories') }}({{ checkboxOptions }}/{{ categories.length }})
                    </div>
                    <div
                        class="category-item"
                        :class="{ active: activeCategory === item.menuId }"
                        v-for="item in categories"
                        :key="`${item.menuId}-${updateKey}`"
                        @click.stop="clickCategory(item.menuId, item)"
                    >
                        <b-form-checkbox v-model="item.check" :indeterminate="item.ind" @change="checkBoxClickCategory(item.menuId, item)" />
                        <span>{{ item.name }}</span>
                        <span style="color: rgb(105, 90, 255); margin-left: 4px">({{ isSelectNum(item.childSpecificationList) }}/{{ item.childLength }})</span>
                    </div>
                </div>
                <div class="tables">
                    <SelectableMealGrid :grouping-data="mealList" :table-columns="tableFields" @change="selectTableChange" />
                </div>
            </div>
            <SelectedItemsDisplay :list="filterMeals" :isDefault="isDefaultList" @change="selectedListChange" @empty="emptyList"></SelectedItemsDisplay>
        </div>
    </Modal>
</template>
<script>
import { menu_others_list, meal_others_change_list } from '@/api/modules/product';
import SelectSearchBox from '@/views/printer/components/SelectSearchBox.vue';
import SelectableMealGrid from './SelectableMealGrid.vue';
import SelectedItemsDisplay from './SelectedItemsDisplay.vue';
import { mapState } from 'vuex';
import { except100 } from '@/utils/tools';
export default {
    name: 'newRelevancyMealModal',
    components: {
        SelectSearchBox,
        SelectableMealGrid,
        SelectedItemsDisplay
    },
    props: {
        noWeight: {
            type: Boolean,
            default: false
        }
    },
    data() {
        return {
            visible: false,
            loading: false,
            menuType: 1,
            isContainDel: false,
            searchText: '',
            categories: [],
            allMealList: [],
            selectedCategories: [2, 3],
            activeCategory: 'all',
            allChecked: false,
            selectedRows: [],
            tableFields: [
                { key: 'check', label: '' },
                { key: 'mealName', label: this.$t('mealName') },
                { key: 'priceAndSpecification', label: this.$t('cost') },
                { key: 'paths', label: this.$t('menuOrGroupMembership') }
            ],
            mealList: [],
            isDefaultList: [],
            updateKey: 0
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        checkboxOptions() {
            return this.categories.filter((item) => item.check || item.ind).length;
        },
        filterMeals() {
            const array = [];
            this.categories.map((tar) => {
                tar.childList?.map((tar2) => {
                    array.push(...tar2.newMealSpecificationList.filter((item) => item.check));
                });
            });
            return array;
        }
    },
    methods: {
        clickCategory(id, item) {
            this.activeCategory = id;
            const target = item ? this.allMealList.filter((item) => item.menuId === id) : this.allMealList;
            const array = [];
            const searchText = this.searchText.toLowerCase();
            target.map((tar) => {
                array.push(
                    ...tar.newMealSpecificationList.filter((tar) => {
                        const nameMatch = tar.mealName.toLowerCase().includes(searchText);
                        const pathMatch = tar.paths.toLowerCase().includes(searchText);
                        return nameMatch || pathMatch;
                    })
                );
            });
            this.mealList = array;
        },
        checkBoxClickCategory(id, item) {
            this.$nextTick(() => {
                if (!item.check && item.childSpecificationList.some((spec) => this.isDefaultList.includes(spec.id))) {
                    this.$set(item, 'ind', true);
                } else {
                    this.$set(item, 'ind', false);
                }
                item.childSpecificationList.map((tar) => {
                    if (!this.isDefaultList.includes(tar.id)) {
                        this.$set(tar, 'check', item.check);
                    }
                });
            });
        },
        search() {
            const searchText = this.searchText.toLowerCase();
            const array = [];

            this.allMealList.map((item) => {
                array.push(
                    ...item.newMealSpecificationList.filter((tar) => {
                        const nameMatch = tar.mealName.toLowerCase().includes(searchText);
                        const pathMatch = tar.paths.toLowerCase().includes(searchText);
                        return this.activeCategory === 'all' ? nameMatch || pathMatch : (nameMatch || pathMatch) && this.activeCategory == item.menuId;
                    })
                );
            });
            this.mealList = array;
        },
        isSelectNum(list) {
            return list.filter((item) => item.check).length;
        },
        async open(list, isDefault, searchList) {
            this.isDefaultList = list;
            this.visible = true;
            this.loading = true;
            this.activeCategory = 'all';
            try {
                const [res1, res2] = await Promise.allSettled([this.getMenuOthersList(), this.getMealOthersChangeList()]);
                res2.value.forEach((item) => {
                    const array = [];
                    item.mealSpecificationList.map((tar) => {
                        const target = {
                            mealName: item.name,
                            priceAndSpecification: tar.name ? `${except100(tar.price)}/${tar.name}` : except100(tar.price),
                            paths: item.paths[0]?.join('/') ?? '',
                            check: list.includes(tar.id),
                            menuId: item.menuId,
                            disabled: isDefault ? list.includes(tar.id) : false,
                            ...tar
                        };
                        array.push(target);
                    });
                    item.newMealSpecificationList = array;
                    return item;
                });
                this.allMealList = res2.value;
                res1.value.forEach((item) => {
                    let num = 0;
                    const childSpecificationList = [];
                    item.childList = res2.value.filter((val) => val.menuId === item.menuId);
                    item.childList.map((tar) => {
                        num += tar.newMealSpecificationList.length;
                        childSpecificationList.push(...tar.newMealSpecificationList);
                    });
                    item.childLength = num;
                    item.childSpecificationList = childSpecificationList;
                    return item;
                });
                this.categories = res1.value;
                this.tableDataChange();
                const array = [];
                res2.value.map((item) => {
                    array.push(...item.newMealSpecificationList);
                });

                this.mealList = array;
                this.loading = false;
            } catch (error) {
                console.log(error);
            } finally {
                this.loading = false;
            }
        },
        // 获取分组列表数据
        async getMenuOthersList() {
            try {
                const data = {
                    menuType: this.menuType,
                    merchantId: this.merchantDetail.merchantId,
                    isContainDel: this.isContainDel,
                    showWeight: this.noWeight ? 0 : 1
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
                    isContainDel: this.isContainDel,
                    showWeight: this.noWeight ? 0 : 1
                };
                const res = await meal_others_change_list(data);
                return res;
            } catch (error) {
                console.log(error);
            }
        },
        //选中规格响应左侧
        selectTableChange(item) {
            const menuIdList = [];
            item.map((tar) => {
                menuIdList.push(tar.menuId);
            });
            const SetMenuIdList = [...new Set(menuIdList)];

            const foundChild = menuIdList && menuIdList.length ? this.categories.filter((child) => SetMenuIdList.includes(child.menuId)) : null;
            if (foundChild && foundChild.length) {
                foundChild.map((tar) => {
                    // 计算选中数量
                    const checkedCount = tar.childSpecificationList.filter((spec) => spec.check).length;
                    const totalCount = tar.childSpecificationList.length;
                    // 全选
                    if (checkedCount === totalCount) {
                        this.$set(tar, 'check', true);
                        this.$set(tar, 'ind', false);
                    }
                    // 部分选中
                    else if (checkedCount > 0) {
                        this.$set(tar, 'check', false);
                        this.$set(tar, 'ind', true);
                    }
                    // 未选中
                    else {
                        this.$set(tar, 'check', false);
                        this.$set(tar, 'ind', false);
                    }
                });
            }
        },
        handleCheckboxChange(val, item) {
            this.$set(item, 'check', val);
            this.checkBoxClickCategory(item.menuId, item);
        },
        tableDataChange(item) {
            this.$nextTick(() => {
                const newCategories = this.categories.map((tar) => {
                    let checkNum = 0;
                    let indNum = 0;
                    tar.childList.forEach((tar2) => {
                        if (tar2.newMealSpecificationList.length > 0) {
                            const isCheckNum = tar2?.newMealSpecificationList.filter((item) => item.check).length;
                            if (isCheckNum == tar2.newMealSpecificationList.length) {
                                checkNum++;
                            }
                            if (isCheckNum > 0 && isCheckNum < tar2.newMealSpecificationList.length) {
                                indNum++;
                            }
                        }
                    });

                    return {
                        ...tar,
                        check: checkNum == tar.childList.length && checkNum != 0,
                        // 存在部分选中的子项 或 (不是全选且有选中的子项)
                        ind: indNum > 0 || (checkNum > 0 && checkNum < tar.childList.length)
                    };
                });
                console.log('ces', newCategories);
                // 使用 Vue.set 更新整个数组
                this.$set(this, 'categories', newCategories);
                // 增加更新key触发重新渲染
                this.updateKey++;
            });
        },
        selectedListChange(item) {
            this.$set(item, 'check', false);
            this.tableDataChange();
        },
        emptyList(item) {
            this.open(this.isDefaultList, true);
        },
        confirm() {
            this.$emit('confirm', this.filterMeals);
            this.visible = false;
        }
    }
};
</script>

<style lang="scss" scoped>
.groups {
    height: 375px;
    width: 200px;
    overflow-y: auto;
    .category-title {
        font-weight: bold;
        padding: 13px 12px;
        border-bottom: 2px solid #e6e6e6;
        cursor: pointer;
        &.active {
            background-color: #e4e0fe;
        }
    }
    .category-item {
        display: flex;
        padding: 16px 12px;
        border-bottom: 1px solid #e6e6e6;
        cursor: pointer;
        &.active {
            background-color: #e4e0fe;
        }
    }
}

.tables {
    width: calc(100% - 200px);
    .custom-table {
        font-size: 15px;
        background: #fff;
        height: 100%;
        overflow: auto;
        .el-table__header th {
            background: #f5f5fa !important;
            color: #999;
            font-weight: 500;
            border-bottom: 1px solid #e6e6e6;
        }
        .el-table__body td {
            border-bottom: 1px solid #f0f0f0;
            vertical-align: middle;
        }
        .el-table__body tr:last-child td {
            border-bottom: none;
        }
        .icon-img {
            width: 18px;
            height: 18px;
            margin-left: 2px;
            vertical-align: middle;
        }
        .el-checkbox__input.is-checked .el-checkbox__inner {
            background-color: #6c63ff;
            border-color: #6c63ff;
        }
        .el-checkbox__input .el-checkbox__inner {
            width: 16px;
            height: 16px;
        }
    }
}
</style>
