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
                        <b-form-checkbox
                            v-show="!isSingle && !showMaxSelectNum"
                            v-model="item.check"
                            :indeterminate="item.ind"
                            :disabled="shouldDisableCategoryCheckbox(item)"
                            @change="checkBoxClickCategory(item.menuId, item)"
                        />

                        <span>{{ item.name }}</span>
                        <span style="color: rgb(105, 90, 255); margin-left: 4px">({{ isSelectNum(item.childSpecificationList) }}/{{ item.childLength }})</span>
                    </div>
                </div>
                <div class="tables">
                    <SelectableMealGrid
                        :is-sigle="isSingle"
                        :grouping-data="mealList"
                        :table-columns="defaultTableFields"
                        :max-select-num="maxSelectNum"
                        :current-select-count="filterMeals.length"
                        :show-max-select-num="showMaxSelectNum"
                        @change="selectTableChange"
                    />
                </div>
            </div>
            <SelectedItemsDisplay :list="filterMeals" :isDefault="isDefaultList" :defaultItemDisabled="defaultItemDisabled" @change="selectedListChange" @empty="emptyList"></SelectedItemsDisplay>
        </div>
    </Modal>
</template>
<script>
import SelectSearchBox from '@/views/printer/components/SelectSearchBox.vue';
import SelectableMealGrid from './SelectableMealGrid.vue';
import SelectedItemsDisplay from './SelectedItemsDisplay.vue';
import { mapState } from 'vuex';
export default {
    name: 'newRelevancyMealModal',
    components: {
        SelectSearchBox,
        SelectableMealGrid,
        SelectedItemsDisplay
    },
    props: {
        // 右侧表格
        tableFields: {
            type: Array,
            default: () => []
        },
        // 仅支持单选
        isSingle: {
            type: Boolean,
            default: false
        },
        // 默认值（外面传进来已选中的不让改）是否禁用 配合 open的list中disabled一起使用
        defaultItemDisabled: {
            type: Boolean,
            default: false
        },
        // 是否显示最大选择数量
        showMaxSelectNum: {
            type: Boolean,
            default: false
        },
        //最大可选择数量
        maxSelectNum: {
            type: Number,
            default: 99999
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
        },
        defaultTableFields() {
            if (this.tableFields.length > 0) {
                return this.tableFields;
            } else {
                return [
                    { key: 'check', label: '' },
                    { key: 'mealName', label: this.$t('mealName') },
                    { key: 'priceAndSpecification', label: this.$t('cost') },
                    { key: 'paths', label: this.$t('menuOrGroupMembership') }
                ];
            }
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
                if (!item.check && this.defaultItemDisabled && item.childSpecificationList.some((spec) => this.isDefaultList.includes(spec.id))) {
                    this.$set(item, 'ind', true);
                } else {
                    this.$set(item, 'ind', false);
                }
                item.childSpecificationList.map((tar) => {
                    if (!this.defaultItemDisabled || (this.defaultItemDisabled && !this.isDefaultList.includes(tar.id))) {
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
        // 判断是否应该禁用分类复选框（未选中且已达到最大数量）
        shouldDisableCategoryCheckbox(item) {
            // 如果没有启用最大数量限制，不禁用
            if (!this.showMaxSelectNum) return false;
            if (this.isSingle) return false;
            // 如果当前项已经选中，不应该禁用（允许取消）
            if (item.check || item.ind) return false;
            // 如果已达到最大选择数量，禁用未选中的分类复选框
            return this.filterMeals.length >= this.maxSelectNum;
        },
        async open(list = [], allMealList = [], categories = [], mealList = []) {
            this.isDefaultList = list;
            this.visible = true;
            this.activeCategory = 'all';
            this.allMealList = allMealList;
            this.categories = categories;
            this.mealList = mealList;
            this.tableDataChange();
        },
        //选中规格响应左侧
        selectTableChange(item) {
            if (this.isSingle) {
                this.categories.map((tar) => {
                    if (item[0].menuId !== tar.menuId) {
                        tar.childSpecificationList.map((tar2) => {
                            this.$set(tar2, 'check', false);
                            this.$set(tar2, 'ind', false);
                        });
                    }
                });
            } else {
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
        emptyList() {
            this.categories.forEach((category) => {
                category.check = false;
                category.ind = false;
                category.childList?.forEach((child) => {
                    child.newMealSpecificationList.forEach((spec) => {
                        // 是否需要默认项清除的判断
                        if (!this.defaultItemDisabled || (this.defaultItemDisabled && !this.isDefaultList.includes(spec.id))) {
                            this.$set(spec, 'check', false);
                        }
                    });
                });
            });
            this.updateKey++; // 强制刷新 categories 渲染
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
    flex-shrink: 0;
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
    // flex: 1;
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
