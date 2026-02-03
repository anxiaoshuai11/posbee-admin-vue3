<template>
    <Modal v-model="visible" :title="$t('addLimitedMealItem')" :size="'xl'" :hide-footer="true" @cancel="handleCancel">
        <div class="step-modal-container">
            <!-- 步骤条 -->
            <div class="step-bar">
                <div class="step-item" :class="{ active: currentStep >= 1, completed: currentStep > 1 }">
                    <div class="step-number">1</div>
                    <div class="step-label">{{ $t('selectLimitTypeAndMethod') }}</div>
                </div>
                <div class="step-line" :class="{ active: currentStep > 1 }"></div>
                <div class="step-item" :class="{ active: currentStep >= 2, completed: currentStep > 2 }">
                    <div class="step-number">2</div>
                    <div class="step-label">{{ $t('setLimitQuantity') }}</div>
                </div>
                <div class="step-line" :class="{ active: currentStep > 2 }"></div>
                <div class="step-item" :class="{ active: currentStep >= 3, completed: currentStep > 3 }">
                    <div class="step-number">3</div>
                    <div class="step-label">{{ $t('selectItems') }}</div>
                </div>
            </div>

            <!-- 步骤内容 -->
            <div class="step-content">
                <!-- 第一步：选择限购类型 -->
                <div v-show="currentStep === 1" class="step-panel">
                    <div class="step-title mb-20">{{ $t('selectLimitTypeAndMethod') }}</div>
                    <!-- 按桌/按人限购 -->
                    <div class="mb-24">
                        <div class="label-text mb-12">{{ $t('limitByTableOrPerson') }}</div>
                        <CardSelect v-model="formData.limitType" :options="limitTypeOptions"></CardSelect>
                    </div>
                    <!-- 按分组/按菜品限购 -->
                    <div>
                        <div class="label-text mb-12">{{ $t('limitByMeal') }}</div>
                        <CardSelect v-model="formData.limitMethod" :options="limitMethodOptions"></CardSelect>
                    </div>
                </div>

                <!-- 第二步：设置限购份数 -->
                <div v-show="currentStep === 2" class="step-panel">
                    <div class="step-title mb-20">{{ $t('setLimitQuantity') }}</div>
                    <div class="quantity-options">
                        <div class="quantity-grid">
                            <div
                                v-for="option in quantityOptions"
                                :key="option.value"
                                class="quantity-option"
                                :class="{ active: formData.quantity === option.value && !isCustomSelected }"
                                @click="selectQuantity(option.value)"
                            >
                                {{ option.label }}
                            </div>
                            <div class="quantity-option custom" :class="{ active: isCustomQuantity }" @click="selectQuantity('custom')">
                                <div class="d-flex align-items-center justify-content-center">
                                    <span class="mr-8">{{ $t('customQuantity') }}</span>
                                    <cleave
                                        v-model="customQuantityValue"
                                        class="form-control"
                                        :raw="false"
                                        :options="cleaveOptions.customQuantity"
                                        :placeholder="$t('enterNumber')"
                                        style="width: 170px"
                                        @input="handleCustomQuantityInput"
                                        @focus="selectQuantity('custom')"
                                        @click.stop
                                    ></cleave>
                                    <span class="ml-8">{{ getQuantityUnit(parseInt(customQuantityValue) || formData.quantity || 0) }}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 第三步：选择餐品/分组 -->
                <div v-show="currentStep === 3" class="step-panel">
                    <div v-loading="loading">
                        <!-- 按分组限购 -->
                        <GroupingDisplay
                            v-if="formData.limitMethod === 'byGroup'"
                            :title="$t('selectMealGroupForLimit')"
                            :button-text="`+ ${$t('addGroup')}`"
                            :empty-text="$t('noGroups')"
                            :groups="selectedGroups"
                            :loading="loading"
                            use-custom-display
                            @addGroup="openSelectGroupModal"
                            @removeGroup="removeGroup"
                        ></GroupingDisplay>
                        <!-- 按菜品限购 -->
                        <div v-else>
                            <div class="d-flex align-items-center justify-content-between mb-12">
                                <div class="step-title">{{ $t('selectMealItemsForLimit') }}</div>
                                <b-button variant="primary" @click="openSelectMealModal">+ {{ $t('addMealItem') }}</b-button>
                            </div>
                            <div v-if="selectedMeals.length === 0" class="text-muted text-center py-4">{{ $t('noMealItems') }}</div>
                            <div v-else class="selected-meals-list">
                                <div
                                    v-for="meal in selectedMeals"
                                    :key="meal.id"
                                    class="selected-meal-item d-flex align-items-center justify-content-between p-12 mb-8"
                                    style="border: 1px solid #e0e0e0; border-radius: 4px"
                                >
                                    <div class="flex-1">
                                        <div class="font-weight-500">{{ meal.mealName || meal.name }}</div>
                                        <div class="text-muted small">{{ meal.paths }}</div>
                                    </div>
                                    <feather-icon icon="XIcon" size="16" class="cursor-pointer ml-12" @click="removeMeal(meal.id)" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 底部按钮 -->
            <div class="step-footer">
                <b-button v-if="currentStep > 1" variant="secondary" class="ml-12" @click="handleBack">
                    {{ $t('back') }}
                </b-button>
                <b-button v-if="currentStep < 3" variant="primary" class="ml-12" @click="handleNext" :disabled="!canNext">
                    {{ $t('nextStep') }}
                </b-button>
                <b-button v-else variant="primary" class="ml-12" @click="handleConfirm" :disabled="!canConfirm">
                    {{ $t('save') }}
                </b-button>
                <b-button variant="secondary" class="ml-12" @click="handleCancel">{{ $t('cancel') }}</b-button>
            </div>
        </div>
        <!-- 选择分组弹窗 -->
        <SelectMealGroupingModal ref="selectMealGroupingModal" :title="$t('chooseMealGroup')" :grouping-data="groupingData" @confirm="groupConfirm"></SelectMealGroupingModal>
        <!-- 选择餐品弹窗 -->
        <RelevancyMealModal ref="relevancyMealModal" :default-item-disabled="true" @confirm="mealConfirm"></RelevancyMealModal>
    </Modal>
</template>

<script>
import { menu_others_list, meal_others_change_list, menu_others_menu_all_list } from '@/api/modules/product';
import GroupingDisplay from '@/views/pay/components/GroupingDisplay.vue';
import RelevancyMealModal from '@/components/NormalMealModal/RelevancyMealModal.vue';
import SelectMealGroupingModal from '@/views/pay/components/SelectMealGroupingModal.vue';
import CardSelect from '@/components/CardSelect/CardSelect.vue';
import { mapState } from 'vuex';
import Cleave from 'vue-cleave-component';
import { dealPrice } from '@/utils/calculate';

export default {
    name: 'MealLimitStepModal',
    components: {
        GroupingDisplay,
        RelevancyMealModal,
        SelectMealGroupingModal,
        CardSelect,
        Cleave
    },
    data() {
        return {
            visible: false,
            currentStep: 1,
            loading: false,
            searchText: '',
            categories: [],
            allMealList: [],
            activeCategory: 'all',
            mealList: [],
            isDefaultList: [],
            updateKey: 0,
            treeData: {},
            formData: {
                limitType: null, // 'byTable' | 'byPerson'
                limitMethod: null, // 'byGroup' | 'byMeal'
                quantity: null, // 限购份数
                selectedItems: [] // 选中的餐品/分组
            },
            customQuantityValue: '',
            isCustomSelected: false, // 是否选择了自定义选项
            selectedGroups: [], // 选中的分组列表（用于 GroupingDisplay）
            selectedMeals: [], // 选中的餐品列表（用于 GroupingDisplay）
            groupingData: [], // 分组数据（用于 SelectMealGroupingModal）
            groupMealCountMap: {}, // 存储每个分组下的餐品总数，用于判断是否全选
            existingLimitRules: [], // 已存在的限购规则，用于禁用已选中的餐品
            // Cleave 配置选项
            cleaveOptions: {
                // 自定义数量：1-9999，最大4位数字
                customQuantity: {
                    numeral: true,
                    numeralIntegerScale: 4,
                    numeralDecimalScale: 0,
                    numeralPositiveOnly: true
                }
            }
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        limitTypeOptions() {
            return [
                {
                    label: this.$t('limitByTable'),
                    value: 'byTable'
                },
                {
                    label: this.$t('limitByPerson'),
                    value: 'byPerson'
                }
            ];
        },
        limitMethodOptions() {
            return [
                // AYCE一期不做：每个分类限购N份
                // {
                //     label: this.$t('limitNPortionsPerCategory'),
                //     value: 'byGroup',
                //     desc: this.$t('limitNPortionsPerCategoryDesc')
                // },
                {
                    label: this.$t('limitNPortionsPerDish'),
                    value: 'byMeal',
                    desc: this.$t('limitNPortionsPerDishDesc')
                }
            ];
        },
        // 根据限购类型获取单位文本（用于计算属性，默认使用复数）
        quantityUnit() {
            // 获取当前数量，如果为空则使用复数形式
            const quantity = this.formData.quantity || this.customQuantityValue || 0;
            return this.getQuantityUnit(quantity);
        },
        // 根据限购类型动态生成数量选项
        quantityOptions() {
            return [
                { label: `1 ${this.getQuantityUnit(1)}`, value: 1 },
                { label: `3 ${this.getQuantityUnit(3)}`, value: 3 },
                { label: `10 ${this.getQuantityUnit(10)}`, value: 10 }
            ];
        },
        isCustomQuantity() {
            // 如果选择了自定义选项（点击了输入框或输入了自定义值），都显示为选中
            // 即使输入的值与预设选项相同，只要 isCustomSelected 为 true，就显示自定义为选中
            return this.isCustomSelected;
        },
        canNext() {
            if (this.currentStep === 1) {
                return this.formData.limitType && this.formData.limitMethod;
            }
            if (this.currentStep === 2) {
                return this.formData.quantity && this.formData.quantity > 0 && this.formData.quantity <= 9999;
            }
            return false;
        },
        canConfirm() {
            if (this.currentStep === 3) {
                if (this.formData.limitMethod === 'byGroup') {
                    return this.selectedGroups && this.selectedGroups.length > 0;
                } else {
                    return this.selectedMeals && this.selectedMeals.length > 0;
                }
            }
            return false;
        },
        checkboxOptions() {
            return this.categories.filter((item) => item.check || item.ind).length;
        },
        filterMeals() {
            if (this.formData.limitMethod === 'byMeal') {
                return this.selectedMeals;
            } else {
                // 按分组限购，返回选中的分组
                return this.selectedGroups;
            }
        },
        tableFields() {
            return [
                { key: 'check', label: '' },
                { key: 'mealName', label: this.$t('mealName') },
                { key: 'priceAndSpecification', label: this.$t('cost') },
                { key: 'paths', label: this.$t('menuOrGroupMembership') }
            ];
        }
    },
    methods: {
        // 根据限购类型和数量获取单位文本（支持单复数）
        getQuantityUnit(quantity) {
            const isSingular = quantity === 1;
            if (this.formData.limitType === 'byTable') {
                return isSingular ? this.$t('portionsPerTableSingular') : this.$t('portionsPerTable');
            } else if (this.formData.limitType === 'byPerson') {
                return isSingular ? this.$t('portionsPerPersonSingular') : this.$t('portionsPerPerson');
            }
            // 默认返回份/人
            return isSingular ? this.$t('portionsPerPersonSingular') : this.$t('portionsPerPerson');
        },
        open(existingLimitRules = []) {
            this.visible = true;
            this.currentStep = 1;
            this.resetForm();
            // 保存已存在的限购规则，用于在弹窗中禁用已选中的餐品
            this.existingLimitRules = existingLimitRules || [];
            this.loadData();
        },
        close() {
            this.visible = false;
            this.resetForm();
        },
        resetForm() {
            this.formData = {
                limitType: null,
                limitMethod: null,
                quantity: null,
                selectedItems: []
            };
            this.customQuantityValue = '';
            this.isCustomSelected = false;
            this.currentStep = 1;
            this.searchText = '';
            this.activeCategory = 'all';
            this.selectedGroups = [];
            this.selectedMeals = [];
            this.groupingData = [];
            this.existingLimitRules = [];
        },
        async loadData() {
            // 第三步不需要预加载数据，数据在打开弹窗时加载
            this.loading = false;
        },
        async getMenuOthersList() {
            try {
                const data = {
                    merchantId: this.merchantDetail.merchantId
                };
                return await menu_others_list(data);
            } catch (error) {
                console.error('获取菜单列表失败:', error);
                return [];
            }
        },
        async getMealOthersChangeList() {
            try {
                const data = {
                    menuId: this.activeCategory === 'all' ? null : this.activeCategory,
                    mealName: this.searchText,
                    merchantId: this.merchantDetail.merchantId
                };
                const res = await meal_others_change_list(data);
                return res;
            } catch (error) {
                console.error('获取餐品列表失败:', error);
                return [];
            }
        },
        buildTreeData(data) {
            // 构建树形数据用于 TreeCheck 组件
            if (!data || data.length === 0) return {};
            // 将第一个菜单作为根节点
            const firstMenu = data[0];
            return {
                id: firstMenu.menuId,
                name: firstMenu.name,
                check: false,
                show: true,
                level: 0,
                childMenuList: firstMenu.childList || []
            };
        },
        selectQuantity(value) {
            if (value === 'custom') {
                this.isCustomSelected = true;
                this.formData.quantity = parseInt(this.customQuantityValue) || null;
            } else {
                this.isCustomSelected = false;
                this.formData.quantity = value;
                this.customQuantityValue = '';
            }
        },
        handleCustomQuantityInput() {
            // cleave 通过 v-model 更新值，这里从 customQuantityValue 获取
            // 当用户输入自定义值时，设置 isCustomSelected 为 true
            this.isCustomSelected = true;
            this.$nextTick(() => {
                const displayValue = this.customQuantityValue || '';
                const numericValue = displayValue.replace(/[^0-9]/g, '');
                if (!numericValue) {
                    this.customQuantityValue = '';
                    this.formData.quantity = null;
                    return;
                }
                let num = parseInt(numericValue, 10);
                // 限制最大值
                if (num > 9999) {
                    this.customQuantityValue = '9999';
                    num = 9999;
                }
                // 限制最小值（但允许用户输入，在失焦时再验证）
                if (num >= 1) {
                    this.formData.quantity = num;
                } else {
                    this.formData.quantity = null;
                }
            });
        },
        handleNext() {
            if (this.currentStep < 3 && this.canNext) {
                this.currentStep++;
                if (this.currentStep === 3) {
                    // 切换到第三步时重新加载数据
                    this.searchText = '';
                    this.activeCategory = 'all';
                    this.loadData();
                }
            }
        },
        handleBack() {
            if (this.currentStep > 1) {
                this.currentStep--;
            }
        },
        handleConfirm() {
            if (!this.canConfirm) return;
            try {
                // 构建返回数据，直接使用 filterMeals（已经是响应式数据的快照）
                const items = Array.isArray(this.filterMeals) ? [...this.filterMeals] : [];
                const result = {
                    limitType: this.formData.limitType,
                    limitMethod: this.formData.limitMethod,
                    quantity: this.formData.quantity,
                    items: items
                };
                // 使用 $nextTick 确保在下一个事件循环中执行，避免阻塞
                this.$nextTick(() => {
                    this.$emit('confirm', result);
                    this.close();
                });
            } catch (error) {
                console.error('保存失败:', error);
                this.$message.error(this.$t('saveFailed') || '保存失败');
            }
        },
        // 打开选择分组弹窗
        async openSelectGroupModal() {
            // 打开弹窗
            this.$refs.selectMealGroupingModal.open();
            // 获取分组数据
            await this.getGroupingData();
        },
        // 打开选择餐品弹窗
        async openSelectMealModal() {
            const selectedIds = this.selectedMeals.map((item) => item.id || item.mealId).filter((id) => id != null && id !== '');

            // 根据当前的限购类型（按桌/按人），获取对应类型的已选中餐品ID列表
            const disabledMealIds = this.getDisabledMealIdsByLimitType();

            console.log('openSelectMealModal:', {
                formDataLimitType: this.formData.limitType,
                existingLimitRulesCount: this.existingLimitRules?.length || 0,
                disabledMealIds: disabledMealIds,
                selectedIds: selectedIds
            });

            // selectedIds 是当前弹窗中已选中的，应该保持选中状态
            // disabledMealIds 是已存在的限购规则中的餐品，应该禁用（但不选中）
            const [allMealList, categories, mealList] = await this.getValues(selectedIds, disabledMealIds);
            // 传递需要禁用的ID列表，并设置 defaultItemDisabled 为 true
            this.$refs.relevancyMealModal.open(disabledMealIds, allMealList, categories, mealList);
        },

        // 根据当前的限购类型，获取对应类型的已选中餐品ID列表（用于禁用）
        getDisabledMealIdsByLimitType() {
            if (!this.formData.limitType || !this.existingLimitRules || this.existingLimitRules.length === 0) {
                console.log('getDisabledMealIdsByLimitType: 条件不满足', {
                    limitType: this.formData.limitType,
                    existingLimitRules: this.existingLimitRules,
                    length: this.existingLimitRules?.length
                });
                return [];
            }

            // 筛选出与当前限购类型相同的规则（只筛选按菜品限购的规则）
            const matchedRules = this.existingLimitRules.filter((rule) => {
                return rule.limitType === this.formData.limitType && rule.limitMethod === 'byMeal';
            });

            // 收集所有匹配规则的餐品ID
            const disabledIds = [];
            matchedRules.forEach((rule, ruleIndex) => {
                if (rule.items && Array.isArray(rule.items) && rule.items.length > 0) {
                    rule.items.forEach((item, itemIndex) => {
                        // 获取餐品ID，尝试多种可能的字段名
                        const mealId = item.mealId || item.id;
                        if (mealId != null && mealId !== '' && mealId !== undefined) {
                            // 保持原始类型（可能是数字或字符串），getValues 方法中会使用 includes 进行匹配
                            disabledIds.push(mealId);
                            console.log(`规则 ${ruleIndex} 项 ${itemIndex}: 餐品 "${item.mealName || item.name}" mealId=${mealId} (类型: ${typeof mealId})`);
                        } else {
                            console.warn(`规则 ${ruleIndex} 项 ${itemIndex}: 餐品 "${item.mealName || item.name}" 没有有效的 mealId`, item);
                        }
                    });
                } else {
                    console.warn(`规则 ${ruleIndex}: 没有 items 或 items 为空`, rule);
                }
            });

            console.log('getDisabledMealIdsByLimitType 结果:', {
                当前限购类型: this.formData.limitType,
                已存在的限购规则总数: this.existingLimitRules.length,
                匹配的规则数: matchedRules.length,
                需要禁用的餐品ID: disabledIds,
                禁用ID详情: disabledIds.map((id) => ({ id, type: typeof id }))
            });

            return disabledIds;
        },
        // 获取分组列表数据（用于 RelevancyMealModal）
        async getMenuOthersList() {
            try {
                const data = {
                    menuType: 1,
                    merchantId: this.merchantDetail.merchantId,
                    isContainDel: false
                };
                return await menu_others_list(data);
            } catch (error) {
                console.error('获取菜单列表失败:', error);
                return [];
            }
        },
        // 根据菜单分类获取餐品列表（用于 RelevancyMealModal）
        async getMealOthersChangeList() {
            try {
                const data = {
                    mealName: '',
                    menuType: 1,
                    merchantId: this.merchantDetail.merchantId,
                    isContainDel: false,
                    showWeight: 0
                };
                const res = await meal_others_change_list(data);
                return res;
            } catch (error) {
                console.error('获取餐品列表失败:', error);
                return [];
            }
        },
        // 数据处理（用于 RelevancyMealModal）
        async getValues(checkItem, disabledItemIds = []) {
            if (this.loading) return [[], [], []];
            this.loading = true;
            try {
                const [res1, res2] = await Promise.allSettled([this.getMenuOthersList(), this.getMealOthersChangeList()]);
                if (res2.status === 'fulfilled' && res2.value) {
                    res2.value.forEach((item) => {
                        let price = '';
                        item.mealSpecificationList?.map((tar) => {
                            if (price == '' || tar.price < price) {
                                price = tar.price;
                            }
                        });
                        // 使用严格相等比较，确保类型匹配
                        // checkItem 是当前弹窗中已选中的餐品ID，应该被选中
                        const isChecked = checkItem.some((id) => id == item.mealId || String(id) === String(item.mealId));
                        // disabledItemIds 是已存在的限购规则中的餐品ID，应该被禁用（无论是否选中）
                        const isDisabled = disabledItemIds.length > 0 && disabledItemIds.some((id) => id == item.mealId || String(id) === String(item.mealId));
                        item.newMealSpecificationList = [
                            {
                                mealName: item.name,
                                priceAndSpecification: dealPrice(price) + `${item?.mealSpecificationList?.length > 1 ? '+' : ''}`,
                                paths: item.paths[0]?.join('/') ?? '',
                                check: isChecked, // 只有当前弹窗中已选中的才选中
                                menuId: item.menuId,
                                id: item.mealId,
                                disabled: isDisabled // 已存在的限购规则中的餐品应该被禁用
                            }
                        ];
                        // 调试日志
                        if (isDisabled) {
                            console.log('禁用餐品:', item.name, 'mealId:', item.mealId, 'disabledItemIds:', disabledItemIds, 'isChecked:', isChecked);
                        }
                        return item;
                    });
                }
                if (res1.status === 'fulfilled' && res1.value) {
                    res1.value.forEach((item) => {
                        let num = 0;
                        const childSpecificationList = [];
                        if (res2.status === 'fulfilled' && res2.value) {
                            item.childList = res2.value.filter((val) => val.menuId === item.menuId);
                            item.childList.map((tar) => {
                                num += tar.newMealSpecificationList.length;
                                childSpecificationList.push(...tar.newMealSpecificationList);
                            });
                        }
                        item.childLength = num;
                        item.childSpecificationList = childSpecificationList;
                        return item;
                    });
                }
                const array = [];
                if (res2.status === 'fulfilled' && res2.value) {
                    res2.value.map((item) => {
                        array.push(...item.newMealSpecificationList);
                    });
                }
                return [res2.status === 'fulfilled' ? res2.value : [], res1.status === 'fulfilled' ? res1.value : [], array];
            } catch (error) {
                console.error('获取数据失败:', error);
                return [[], [], []];
            } finally {
                this.loading = false;
            }
        },
        // 分组选择确认
        groupConfirm(groupingList) {
            // 将分组列表转换为 GroupingDisplay 需要的格式，同时保留原始数据
            const groups = [];
            groupingList.forEach((menu) => {
                if (menu.childMenuList && menu.childMenuList.length > 0) {
                    menu.childMenuList.forEach((group) => {
                        groups.push({
                            id: group.id || group.menuId,
                            name: group.name || group.menuName,
                            menuId: menu.menuId || menu.id,
                            menuName: menu.name || menu.menuName,
                            groupName: group.name || group.menuName,
                            paths: group.paths || `${menu.name || menu.menuName} > ${group.name || group.menuName}`,
                            // 保留原始数据，以便后续使用
                            ...group
                        });
                    });
                }
            });
            this.selectedGroups = groups;
            this.updateSelectedItems();
        },
        // 递归处理分组数据，添加 show 和 check 属性
        recursionList(arr, selectedIds = []) {
            return arr.map((item) => {
                const newItem = { ...item };
                newItem.show = true;
                newItem.id = newItem?.id || newItem.menuId;
                newItem.check = selectedIds.includes(newItem.id);

                if (newItem.childMenuList && newItem.childMenuList.length > 0) {
                    newItem.childMenuList = this.recursionList(newItem.childMenuList, selectedIds);
                    newItem.check = newItem.childMenuList.filter((val) => val.check).length === newItem.childMenuList.length;
                }
                return newItem;
            });
        },
        // 餐品选择确认
        mealConfirm(mealList) {
            // 按菜品限购：每个菜品单独显示，不合并为"所有菜品"
            const processedMeals = mealList.map((item) => {
                // 解析路径，提取菜单名和分组名
                let menuName = item.menuName || '';
                let groupName = item.groupName || '';
                let paths = item.paths || '';

                // 如果 paths 是字符串，解析它（格式：菜单名/分组名）
                if (typeof paths === 'string' && paths) {
                    const pathParts = paths
                        .split('/')
                        .map((p) => p.trim())
                        .filter((p) => p);
                    if (pathParts.length >= 1) {
                        menuName = pathParts[0] || '';
                    }
                    if (pathParts.length >= 2) {
                        groupName = pathParts[1] || '';
                    }
                    // 重新构建 paths 为 "菜单名 > 分组名 > 菜品名" 格式
                    const pathArray = [menuName, groupName, item.mealName || item.name].filter((p) => p);
                    paths = pathArray.join(' > ');
                } else if (item.paths && Array.isArray(item.paths) && item.paths.length > 0) {
                    // 如果 paths 是数组
                    const pathArray = Array.isArray(item.paths[0]) ? item.paths[0] : item.paths;
                    if (pathArray.length >= 1) {
                        menuName = pathArray[0] || '';
                    }
                    if (pathArray.length >= 2) {
                        groupName = pathArray[1] || '';
                    }
                    paths = pathArray.join(' > ');
                } else {
                    // 如果没有路径信息，使用默认值
                    paths = item.mealName || item.name || '';
                }

                // RelevancyMealModal 返回的数据中，mealId 存储在 id 字段中
                // 从接口返回的原始数据中，mealId 是数字类型
                const mealId = item.id || item.mealId;

                return {
                    // 保留原始数据，以便后续使用（包括 mealId）
                    ...item,
                    // 设置必要的字段
                    id: mealId,
                    mealId: mealId != null && mealId !== '' ? mealId : item.mealId || item.id, // 确保 mealId 有值
                    name: item.mealName || item.name,
                    specification: item.name || item.specName || '',
                    menuId: item.menuId,
                    menuName: menuName,
                    groupName: groupName,
                    paths: paths,
                    mealName: item.mealName || item.name,
                    isAllDishes: false
                };
            });

            this.selectedMeals = processedMeals;
            this.updateSelectedItems();
        },
        // 移除分组
        removeGroup(id) {
            this.selectedGroups = this.selectedGroups.filter((item) => item.id !== id);
            this.updateSelectedItems();
        },
        // 移除餐品
        removeMeal(id) {
            this.selectedMeals = this.selectedMeals.filter((item) => item.id !== id);
            this.updateSelectedItems();
        },
        // 获取分组数据
        async getGroupingData() {
            try {
                const data = {
                    merchantId: this.merchantDetail.merchantId,
                    isContainDel: true,
                    menuType: 1
                };
                const res = await menu_others_menu_all_list(data);
                if (res && res.length > 0) {
                    // 获取已选中的分组ID列表
                    const selectedIds = this.selectedGroups.map((item) => item.id);
                    // 处理分组数据，添加 show 和 check 属性
                    this.groupingData = this.recursionList(res, selectedIds);
                }
            } catch (error) {
                console.error('获取分组数据失败:', error);
            }
        },
        // 获取每个分组下的餐品总数，用于判断是否全选
        async getGroupMealCountMap() {
            try {
                const data = {
                    merchantId: this.merchantDetail.merchantId,
                    isContainDel: true,
                    menuType: 1
                };
                // 获取所有餐品列表
                const mealRes = await meal_others_change_list({
                    ...data,
                    showWeight: 1
                });
                // 获取分组列表
                const groupRes = await menu_others_list({
                    menuType: 1,
                    merchantId: this.merchantDetail.merchantId,
                    isContainDel: true
                });

                // 构建分组餐品数量映射
                this.groupMealCountMap = {};
                if (mealRes && groupRes) {
                    // 按照 RelevancyMealModal 的方式处理数据
                    // 为每个菜单填充 childList（分组列表）
                    groupRes.forEach((menu) => {
                        // 过滤出属于该菜单的餐品
                        const menuMeals = mealRes.filter((meal) => meal.menuId === menu.menuId);

                        // 按分组名分组餐品
                        const mealsByGroup = {};
                        menuMeals.forEach((meal) => {
                            // 从 paths 中提取分组名
                            let groupName = '';
                            if (meal.paths) {
                                if (Array.isArray(meal.paths) && meal.paths[0]) {
                                    // paths 是数组格式 [[菜单名, 分组名, ...]]
                                    const pathArray = Array.isArray(meal.paths[0]) ? meal.paths[0] : meal.paths;
                                    groupName = pathArray[1] || '';
                                } else if (typeof meal.paths === 'string') {
                                    // paths 是字符串格式 "菜单名/分组名"
                                    const pathParts = meal.paths
                                        .split('/')
                                        .map((p) => p.trim())
                                        .filter((p) => p);
                                    groupName = pathParts[1] || '';
                                }
                            }

                            if (groupName) {
                                if (!mealsByGroup[groupName]) {
                                    mealsByGroup[groupName] = [];
                                }
                                mealsByGroup[groupName].push(meal);
                            }
                        });

                        // 统计每个分组下的规格数量
                        Object.keys(mealsByGroup).forEach((groupName) => {
                            const groupMeals = mealsByGroup[groupName];
                            let totalCount = 0;

                            groupMeals.forEach((meal) => {
                                if (meal.mealSpecificationList) {
                                    totalCount += meal.mealSpecificationList.length;
                                } else if (meal.newMealSpecificationList) {
                                    totalCount += meal.newMealSpecificationList.length;
                                } else {
                                    // 如果没有规格列表，说明是单规格餐品
                                    totalCount += 1;
                                }
                            });

                            // 使用 menuId 和 groupName 生成 groupKey，确保与 mealConfirm 中一致
                            const groupKey = `${menu.menuId}_${groupName}`;
                            this.groupMealCountMap[groupKey] = totalCount;
                        });
                    });
                }
            } catch (error) {
                console.error('获取分组餐品数量失败:', error);
                this.groupMealCountMap = {};
            }
        },
        handleCancel() {
            this.close();
        },
        updateSelectedItems() {
            // 更新选中的项目
            if (this.formData.limitMethod === 'byMeal') {
                this.formData.selectedItems = this.selectedMeals;
            } else {
                this.formData.selectedItems = this.selectedGroups;
            }
        }
    }
};
</script>

<style lang="scss" scoped>
$primary-color: #695aff;

.step-modal-container {
    padding: 20px;
}

.step-bar {
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 40px;
    padding: 0 40px;
}

.step-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    position: relative;

    .step-number {
        width: 32px;
        height: 32px;
        border-radius: 50%;
        background: #e0e0e0;
        color: #999;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 600;
        margin-bottom: 8px;
        transition: all 0.3s;
    }

    .step-label {
        font-size: 14px;
        color: #999;
        transition: all 0.3s;
    }

    &.active {
        .step-number {
            background: $primary-color;
            color: #fff;
        }
        .step-label {
            color: $primary-color;
            font-weight: 500;
        }
    }

    &.completed {
        .step-number {
            background: $primary-color;
            color: #fff;
            &::after {
                content: '✓';
            }
        }
    }
}

.step-line {
    flex: 1;
    height: 2px;
    background: #e0e0e0;
    margin: 0 20px;
    margin-bottom: 20px;
    transition: all 0.3s;

    &.active {
        background: $primary-color;
    }
}

.step-content {
    min-height: 400px;
}

.step-panel {
    padding: 20px;
}

.step-title {
    font-size: 16px;
    font-weight: 600;
    color: #333;
}

.label-text {
    font-size: 14px;
    font-weight: 500;
    color: #333;
}

.quantity-options {
    .quantity-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 16px;
    }

    .quantity-option {
        padding: 16px;
        border: 2px solid #e0e0e0;
        border-radius: 8px;
        text-align: center;
        cursor: pointer;
        transition: all 0.3s;
        font-size: 14px;

        &:hover {
            border-color: $primary-color;
        }

        &.active {
            border-color: $primary-color;
            background: #f5f4ff;
            color: $primary-color;
            font-weight: 500;
        }

        &.custom {
            text-align: left;
        }
    }
}

.step-footer {
    display: flex;
    justify-content: flex-end;
    padding: 20px 0;
    border-top: 1px solid #e0e0e0;
    margin-top: 20px;
}

.groups {
    width: 240px;
    border-right: 1px solid #e0e0e0;
    padding-right: 16px;
    margin-right: 16px;
    max-height: 500px;
    overflow-y: auto;
}

.category-title {
    padding: 12px;
    font-weight: 600;
    cursor: pointer;
    border-radius: 4px;
    margin-bottom: 8px;

    &:hover {
        background: #f5f5f5;
    }

    &.active {
        background: #f5f4ff;
        color: $primary-color;
    }
}

.category-item {
    padding: 12px;
    cursor: pointer;
    border-radius: 4px;
    margin-bottom: 4px;
    display: flex;
    align-items: center;

    &:hover {
        background: #f5f5f5;
    }

    &.active {
        background: #f5f4ff;
        color: $primary-color;
    }

    span {
        margin-left: 8px;
    }
}

.tables {
    flex: 1;
    max-height: 500px;
    overflow-y: auto;
}

.selected-meals-list {
    max-height: 400px;
    overflow-y: auto;
}

.selected-meal-item {
    transition: all 0.3s;
    &:hover {
        background-color: #f5f5f5;
    }
}
</style>
