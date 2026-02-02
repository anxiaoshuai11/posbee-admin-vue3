<template>
    <div class="partial-meal-limit">
        <div class="color333 mb-12" style="font-weight: 500; font-size: 16px">{{ $t('partialMealPurchaseLimit') }}</div>
        <b-form-radio-group v-model="enabled" stacked class="mb-16" @input="handleEnabledChange">
            <b-form-radio :value="true" class="mb-8">{{ $t('setMealPurchaseLimitRules') }}</b-form-radio>
            <b-form-radio :value="false">{{ $t('doNotSetMealPurchaseLimit') }}</b-form-radio>
        </b-form-radio-group>
        <div v-if="enabled">
            <div class="d-flex justify-content-between align-items-center mb-16">
                <b-button variant="primary" class="add-btn" @click="handleAdd">
                    <i class="el-icon-plus mr-8"></i>
                    {{ $t('addLimitedMealItem') }}
                </b-button>
            </div>
            <!-- 限购规则表格 -->
            <p-table :data="limitRules" border class="limit-table" max-height="400">
                <p-table-column :label="$t('limitType')">
                    <template #default="scope">
                        {{ scope.row.limitType === 'byTable' ? $t('limitByTable') : $t('limitByPerson') }}
                    </template>
                </p-table-column>
                <p-table-column :label="$t('limitMethod')">
                    <template #default="scope">
                        {{ scope.row.limitMethod === 'byGroup' ? $t('limitNPortionsPerCategory') : $t('limitNPortionsPerDish') }}
                    </template>
                </p-table-column>
                <p-table-column :label="$t('LimitedItems')">
                    <template #default="scope">
                        <div v-for="(item, index) in scope.row.items" :key="index" class="limit-item-path">
                            {{ formatItemPath(item, scope.row.limitMethod) }}
                        </div>
                    </template>
                </p-table-column>
                <p-table-column :label="$t('limitQuantity')">
                    <template #default="scope">
                        <cleave
                            :ref="`quantityInput_${scope.$index}`"
                            v-model="scope.row.quantityDisplay"
                            class="form-control"
                            :raw="false"
                            :options="cleaveOptions.quantity"
                            :placeholder="$t('enterNumber')"
                            style="width: 80px"
                            @input="handleQuantityInput(scope.row, scope.$index)"
                            @blur="handleQuantityBlur(scope.row, scope.$index)"
                        ></cleave>
                    </template>
                </p-table-column>
                <p-table-column :label="$t('actions')" width="80">
                    <template #default="scope">
                        <i class="el-icon-delete action-icon" @click="handleDelete(scope.$index)" :title="$t('delete')"></i>
                    </template>
                </p-table-column>
                <template v-slot:empty>
                    <img src="@/assets/image/common/no-data.svg" alt="no-data" class="no-data-img" />
                    <div class="empty-text">{{ $t('noLimitedMealItems') }}</div>
                </template>
            </p-table>
        </div>
        <!-- 步骤条弹窗 -->
        <MealLimitStepModal ref="mealLimitStepModal" @confirm="handleModalConfirm"></MealLimitStepModal>
    </div>
</template>

<script>
import LineTitle from '@/components/LineTitle/LineTitle.vue';
import MealLimitStepModal from './MealLimitStepModal.vue';
import Cleave from 'vue-cleave-component';

export default {
    name: 'PartialMealLimit',
    components: {
        LineTitle,
        MealLimitStepModal,
        Cleave
    },
    props: {
        value: {
            type: Array,
            default: () => []
        },
        enabledProp: {
            type: Boolean,
            default: undefined // undefined 表示使用内部状态，有值则使用外部传入的值
        }
    },
    data() {
        return {
            enabled: false, // true 表示"设置餐品限购规则"，false 表示"不设置餐品限购"
            limitRules: [],
            isInternalUpdate: false, // 标志位，防止循环更新
            // Cleave 配置选项
            cleaveOptions: {
                // 限购数量：1-9999，最大4位数字
                quantity: {
                    numeral: true,
                    numeralIntegerScale: 4,
                    numeralDecimalScale: 0,
                    numeralPositiveOnly: true
                }
            }
        };
    },
    watch: {
        value: {
            handler(newVal) {
                // 如果是内部更新触发的，不处理
                if (this.isInternalUpdate) {
                    return;
                }
                if (newVal && newVal.length > 0) {
                    // 初始化 quantityDisplay 属性
                    const rules = newVal.map((rule) => ({
                        ...rule,
                        quantityDisplay: rule.quantityDisplay || (rule.quantity ? String(rule.quantity) : '')
                    }));
                    this.limitRules = rules;
                    // 如果 enabledProp 未定义，则根据 limitRules 是否为空来判断
                    if (this.enabledProp === undefined) {
                        this.enabled = true;
                    }
                } else {
                    this.limitRules = [];
                    // 如果 enabledProp 未定义，则根据 limitRules 是否为空来判断
                    if (this.enabledProp === undefined) {
                        this.enabled = false;
                    }
                }
            },
            immediate: true
        },
        enabledProp: {
            handler(newVal) {
                // 如果 enabledProp 有值，使用外部传入的值
                if (newVal !== undefined) {
                    this.enabled = newVal;
                }
            },
            immediate: true
        },
        limitRules: {
            handler(newVal, oldVal) {
                // 如果是内部更新触发的，不emit
                if (this.isInternalUpdate) {
                    return;
                }

                // 避免不必要的更新：检查数组长度和引用
                if (oldVal && Array.isArray(newVal) && Array.isArray(oldVal) && newVal.length === oldVal.length && newVal === oldVal) {
                    return;
                }

                // 初始化 quantityDisplay 属性
                if (newVal && Array.isArray(newVal)) {
                    newVal.forEach((rule) => {
                        if (rule.quantity && !rule.hasOwnProperty('quantityDisplay')) {
                            this.$set(rule, 'quantityDisplay', String(rule.quantity));
                        }
                    });
                }

                this.isInternalUpdate = true;
                this.$nextTick(() => {
                    this.$emit('input', newVal);
                    this.$emit('change', newVal);
                    this.isInternalUpdate = false;
                });
            },
            deep: true
        }
    },
    methods: {
        handleEnabledChange(value) {
            // 防止循环触发
            if (this.isInternalUpdate) {
                return;
            }

            // 更新内部 enabled 状态
            this.enabled = value;
            // 切换时不清空限购规则，保留用户已选择的内容
            // 通知父组件 enabled 状态变化
            this.$emit('enabled-change', value);
        },
        // 获取当前是否启用了限购规则
        isEnabled() {
            return this.enabled;
        },
        // 验证是否有规则（如果启用了但没有规则，返回 false）
        validate() {
            if (this.enabled && this.limitRules.length === 0) {
                return false;
            }
            return true;
        },
        handleAdd() {
            // 传递所有限购规则，用于在弹窗中禁用已选中的餐品
            console.log('handleAdd: 传递限购规则', {
                limitRulesCount: this.limitRules.length,
                limitRules: this.limitRules,
                byMealRules: this.limitRules.filter((rule) => rule.limitMethod === 'byMeal'),
                mealIds: this.limitRules.filter((rule) => rule.limitMethod === 'byMeal').flatMap((rule) => rule.items?.map((item) => item.mealId).filter(Boolean) || [])
            });
            this.$refs.mealLimitStepModal.open(this.limitRules);
        },
        handleModalConfirm(data) {
            try {
                // 处理弹窗确认，将数据转换为表格行
                if (!data || !data.items || !Array.isArray(data.items)) {
                    console.error('Invalid data received:', data);
                    return;
                }
                const formattedItems = this.formatItems(data.items, data.limitMethod);
                this.isInternalUpdate = true;

                // 每个菜品/分类单独占一行，不合并
                formattedItems.forEach((item) => {
                    this.limitRules.push({
                        limitType: data.limitType,
                        limitMethod: data.limitMethod,
                        quantity: data.quantity,
                        quantityDisplay: String(data.quantity || ''), // 初始化显示值
                        items: [item] // 每个规则只包含一个菜品/分类
                    });
                });

                this.$nextTick(() => {
                    this.isInternalUpdate = false;
                    // 通知父组件数据已更新，清除错误提示
                    this.$emit('clear-error');
                });
            } catch (error) {
                console.error('处理弹窗确认失败:', error);
                this.$message.error(this.$t('saveFailed') || '保存失败');
            }
        },
        formatItems(items, limitMethod) {
            // 格式化选中的项目
            if (!items || !Array.isArray(items)) {
                return [];
            }
            try {
                if (limitMethod === 'byMeal') {
                    // 按菜品限购：菜单名 > 分组名 > 菜品名
                    return items.map((item) => {
                        // 确保 mealId 有值，优先使用 mealId，如果没有则使用 id
                        const mealId = item.mealId != null && item.mealId !== '' ? item.mealId : item.id != null && item.id !== '' ? item.id : null;
                        return {
                            type: 'meal',
                            menuName: item.menuName || '',
                            groupName: item.groupName || '',
                            mealName: item.mealName || item.name || '',
                            mealId: mealId, // 不设置默认值，保持原始值（可能是数字）
                            paths: item.paths || ''
                        };
                    });
                } else {
                    // 按分组限购：菜单名 > 分组名 > 所有菜品
                    return items.map((item) => ({
                        type: 'group',
                        menuName: item.menuName || '',
                        groupName: item.name || '',
                        groupId: item.id || '',
                        paths: item.paths || ''
                    }));
                }
            } catch (error) {
                console.error('格式化项目失败:', error);
                return [];
            }
        },
        formatItemPath(item, limitMethod) {
            // 格式化显示路径
            if (limitMethod === 'byMeal') {
                // 按菜品限购：如果标记为"所有菜品"，显示为"菜单名 > 分组名 > (所有菜品)"
                if (item.isAllDishes) {
                    const parts = [];
                    if (item.menuName) parts.push(item.menuName);
                    if (item.groupName) parts.push(item.groupName);
                    parts.push(`(${this.$t('allDishes')})`);
                    return parts.join(' > ') || item.paths || '';
                }
                // 按菜品限购：菜单名 > 分组名 > 菜品名
                const parts = [];
                if (item.menuName) parts.push(item.menuName);
                if (item.groupName) parts.push(item.groupName);
                if (item.mealName) parts.push(item.mealName);
                return parts.join(' > ') || item.paths || '';
            } else {
                // 按分组限购：菜单名 > 分组名 > 所有菜品
                const parts = [];
                if (item.menuName) parts.push(item.menuName);
                if (item.groupName) parts.push(item.groupName);
                parts.push(`(${this.$t('allDishes')})`);
                return parts.join(' > ') || item.paths || '';
            }
        },
        handleQuantityInput(item, index) {
            // 输入时暂时禁用 watch，避免卡顿
            this.isInternalUpdate = true;
            // 处理输入值变化 - cleave 通过 v-model 更新值，这里从 quantityDisplay 获取
            this.$nextTick(() => {
                const displayValue = item.quantityDisplay || '';
                const numericValue = displayValue.replace(/[^0-9]/g, '');
                if (numericValue) {
                    const intValue = parseInt(numericValue, 10);
                    // 限制最大值
                    if (intValue > 9999) {
                        const inputRef = this.$refs[`quantityInput_${index}`];
                        if (inputRef && inputRef.$el) {
                            const input = inputRef.$el.querySelector('input');
                            if (input) {
                                input.value = '9999';
                                input.dispatchEvent(new Event('input', { bubbles: true }));
                            }
                        }
                        this.$set(item, 'quantityDisplay', '9999');
                        this.$set(item, 'quantity', 9999);
                    } else if (intValue >= 1) {
                        this.$set(item, 'quantity', intValue);
                    } else {
                        // 小于1的值，暂时保留显示值，但 quantity 设为 null
                        this.$set(item, 'quantity', null);
                    }
                } else {
                    this.$set(item, 'quantity', null);
                }
                // 恢复 watch，触发更新
                this.$nextTick(() => {
                    this.isInternalUpdate = false;
                });
            });
        },
        handleQuantityBlur(item, index) {
            // 失焦时最终验证
            const displayValue = item.quantityDisplay || '';
            const numericValue = displayValue.replace(/[^0-9]/g, '');

            if (!numericValue) {
                // 如果为空，设置为1
                this.$set(item, 'quantityDisplay', '1');
                this.$set(item, 'quantity', 1);
            } else {
                const intValue = parseInt(numericValue, 10);
                // 验证数量范围
                let quantity = intValue;
                if (quantity < 1) {
                    quantity = 1;
                } else if (quantity > 9999) {
                    quantity = 9999;
                }

                // 更新数量
                if (quantity !== item.quantity) {
                    this.$set(item, 'quantity', quantity);
                    this.$set(item, 'quantityDisplay', String(quantity));
                    // 更新输入框显示值
                    const inputRef = this.$refs[`quantityInput_${index}`];
                    if (inputRef && inputRef.$el) {
                        const input = inputRef.$el.querySelector('input');
                        if (input && input.value !== String(quantity)) {
                            input.value = String(quantity);
                            input.dispatchEvent(new Event('input', { bubbles: true }));
                        }
                    }
                }
            }

            // 恢复 watch，触发更新
            this.$nextTick(() => {
                this.isInternalUpdate = false;
            });
        },
        handleDelete(index) {
            this.$bus.$emit('confirmModal', {
                visible: true,
                title: this.$t('sure'),
                content: this.$t('confirmDeleteLimitRule'),
                confirmText: this.$t('confirmBtn'),
                confirmCallback: ({ hideModal, showSubmitLoading }) => {
                    // 设置内部更新标志，防止触发循环更新
                    this.isInternalUpdate = true;
                    this.limitRules.splice(index, 1);
                    // 删除后即使没有规则了，也保持"设置餐品限购规则"状态，不自动切换到"不设置餐品限购"
                    // 在下一个事件循环中重置标志
                    this.$nextTick(() => {
                        this.isInternalUpdate = false;
                    });
                    hideModal();
                }
            });
        }
    }
};
</script>

<style lang="scss" scoped>
$primary-color: #695aff;
.partial-meal-limit {
    .add-btn {
        background: $primary-color;
        border: none;
        color: #fff;
    }

    .limit-table {
        background: #fff;
    }

    .limit-item-path {
        font-size: 14px;
        color: #333;
        margin-bottom: 4px;

        &:last-child {
            margin-bottom: 0;
        }
    }

    .action-icon {
        color: $primary-color;
        cursor: pointer;
        font-size: 18px;
        transition: color 0.2s;

        &:hover {
            color: #a084ff;
        }
    }

    .empty-state {
        text-align: center;
        padding: 40px 0;

        .no-data-img {
            width: 120px;
            height: 120px;
            margin-bottom: 16px;
        }

        .empty-text {
            color: #999;
            font-size: 14px;
        }
    }
}
</style>
