<template>
    <div class="default-card mt-12 p-20">
        <b-form-group>
            <div class="d-flex color333 flex-start">
                <LineTitle :title="$t('orderPurchaseLimit')"></LineTitle>
                <b-form-checkbox class="ml-1" v-model="localValue.enableOrderPurchaseLimit" name="check-button" switch inline @change="handleChange(true)"></b-form-checkbox>
            </div>
            <validation-observer ref="orderPurchaseLimitObserver" #default="{ invalid }">
                <div v-if="localValue.enableOrderPurchaseLimit">
                    <div class="order-purchase-limit-content">
                        <!-- AYCE一期不做：点餐总份数限制 -->
                        <div v-if="showTotalQuantityLimit">
                            <div class="color333 mb-12" style="font-weight: 500; font-size: 16px">{{ $t('totalQuantityLimit') }}</div>
                            <b-form-radio-group v-model="localValue.totalQuantityLimitType" stacked @input="handleTotalQuantityLimitTypeChange">
                                <b-form-radio value="limited" class="mb-8">
                                    {{ $t('limitTotalQuantity') }}
                                </b-form-radio>
                                <b-form-radio value="unlimited">
                                    {{ $t('noLimitTotalQuantity') }}
                                </b-form-radio>
                            </b-form-radio-group>
                            <!-- 总份数限制规则 -->
                            <div v-if="localValue.totalQuantityLimitType === 'limited'" class="mt-12">
                                <div class="color333 mb-12" style="font-weight: 500; font-size: 16px">{{ $t('totalQuantityLimitRule') }}</div>
                                <b-form-radio-group v-model="localValue.totalQuantityLimitRule" stacked @input="handleTotalQuantityLimitRuleChange">
                                    <!-- 按桌限制 -->
                                    <div class="mb-8">
                                        <validation-provider
                                            v-if="localValue.totalQuantityLimitRule === 'byTable'"
                                            #default="{ errors }"
                                            :name="$t('totalQuantityLimitValue')"
                                            rules="required|positive|integer|between:1,9999"
                                            vid="totalQuantityLimitValueByTable"
                                        >
                                            <div>
                                                <div class="d-flex align-items-center">
                                                    <b-form-radio value="byTable"></b-form-radio>
                                                    <label class="mb-0 mr-2" style="font-size: inherit">
                                                        {{ $t('limitByTable') }}
                                                    </label>
                                                    <b-input-group :append="$t('portionsPerTable')" class="input-group-merge" style="width: 300px">
                                                        <cleave
                                                            key="byTable-input"
                                                            ref="totalQuantityLimitValueInputByTable"
                                                            v-model="totalQuantityLimitValueDisplay"
                                                            class="form-control"
                                                            :raw="false"
                                                            :options="cleaveOptions.totalQuantityLimitValue"
                                                            :placeholder="$t('enterNumber')"
                                                            @blur="handleTotalQuantityLimitValueBlur"
                                                            @input="handleTotalQuantityLimitValueInput"
                                                        ></cleave>
                                                    </b-input-group>
                                                </div>
                                                <small class="text-danger">{{ errors[0] }}</small>
                                            </div>
                                        </validation-provider>
                                        <div v-else class="d-flex align-items-center">
                                            <b-form-radio value="byTable"></b-form-radio>
                                            <label class="mb-0 mr-2" style="font-size: inherit">
                                                {{ $t('limitByTable') }}
                                            </label>
                                        </div>
                                    </div>
                                    <!-- 按人数限制 -->
                                    <div>
                                        <validation-provider
                                            v-if="localValue.totalQuantityLimitRule === 'byPerson'"
                                            #default="{ errors }"
                                            :name="$t('totalQuantityLimitValue')"
                                            rules="required|positive|integer|between:1,9999"
                                            vid="totalQuantityLimitValueByPerson"
                                        >
                                            <div>
                                                <div class="d-flex align-items-center">
                                                    <b-form-radio value="byPerson"></b-form-radio>
                                                    <label class="mb-0 mr-2" style="font-size: inherit">
                                                        {{ $t('limitByPerson') }}
                                                    </label>
                                                    <b-input-group :append="$t('portionsPerPerson')" class="input-group-merge" style="width: 300px">
                                                        <cleave
                                                            key="byPerson-input"
                                                            ref="totalQuantityLimitValueInputByPerson"
                                                            v-model="totalQuantityLimitValueDisplay"
                                                            class="form-control"
                                                            :raw="false"
                                                            :options="cleaveOptions.totalQuantityLimitValue"
                                                            :placeholder="$t('enterNumber')"
                                                            @blur="handleTotalQuantityLimitValueBlur"
                                                            @input="handleTotalQuantityLimitValueInput"
                                                        ></cleave>
                                                    </b-input-group>
                                                </div>
                                                <small class="text-danger">{{ errors[0] }}</small>
                                            </div>
                                        </validation-provider>
                                        <div v-else class="d-flex align-items-center">
                                            <b-form-radio value="byPerson"></b-form-radio>
                                            <label class="mb-0 mr-2" style="font-size: inherit">
                                                {{ $t('limitByPerson') }}
                                            </label>
                                        </div>
                                    </div>
                                </b-form-radio-group>
                            </div>
                        </div>
                        <!-- 部分餐品限购 -->
                        <div class="mt-20">
                            <PartialMealLimit
                                ref="partialMealLimit"
                                v-model="localValue.partialMealLimitRules"
                                :enabled-prop="localValue.partialMealLimitEnabled"
                                @change="handlePartialMealLimitChange"
                                @enabled-change="handlePartialMealLimitEnabledChange"
                                @clear-error="handleClearError"
                            ></PartialMealLimit>
                        </div>
                        <!-- 错误提示 -->
                        <div v-if="errorMessage" class="error-message mt-1">
                            {{ errorMessage }}
                        </div>
                    </div>
                </div>
                <SubmitButton class="w-120 mt-4" :loading.sync="saveLoading" :disabled="isSaveButtonDisabled(invalid)" @click="handleSave" :text="$t('save')" />
            </validation-observer>
        </b-form-group>
    </div>
</template>

<script>
import useIntegerInput from '../hooks/useIntegerInput';
import PartialMealLimit from './PartialMealLimit.vue';
import Cleave from 'vue-cleave-component';
import SubmitButton from '@/components/SubmitButton/SubmitButton.vue';

export default {
    name: 'OrderPurchaseLimit',
    components: {
        PartialMealLimit,
        Cleave,
        SubmitButton
    },
    props: {
        value: {
            type: Object,
            required: true
        }
    },
    data() {
        return {
            // AYCE一期不做：点餐总份数限制
            showTotalQuantityLimit: false,
            localValue: {
                enableOrderPurchaseLimit: false,
                totalQuantityLimitType: 'unlimited',
                totalQuantityLimitRule: 'byPerson',
                totalQuantityLimitValue: null,
                partialMealLimitRules: [],
                partialMealLimitEnabled: false // 是否设置餐品限购规则：true=设置，false=不设置
            },
            errorMessage: '', // 保存错误提示信息
            saveLoading: false, // 保存按钮的loading状态
            // Hooks 实例
            totalQuantityLimitValueHook: null,
            // Cleave 配置选项
            cleaveOptions: {
                // 总份数限制值：1-9999，最大4位数字
                totalQuantityLimitValue: {
                    numeral: true,
                    numeralIntegerScale: 4,
                    numeralDecimalScale: 0,
                    numeralPositiveOnly: true
                }
            }
        };
    },
    computed: {
        // 总份数限制值显示值
        totalQuantityLimitValueDisplay: {
            get() {
                return this.totalQuantityLimitValueHook ? this.totalQuantityLimitValueHook.displayValue.get() : '';
            },
            set(value) {
                if (this.totalQuantityLimitValueHook) {
                    this.totalQuantityLimitValueHook.displayValue.set(value);
                }
            }
        }
    },
    watch: {
        value: {
            immediate: true,
            deep: true,
            handler(newVal) {
                if (newVal) {
                    // 避免不必要的更新，只在真正变化时才更新
                    const newPartialMealLimitRules = newVal.partialMealLimitRules || [];
                    const currentPartialMealLimitRules = this.localValue.partialMealLimitRules || [];

                    // 检查数组长度和引用是否相同，避免深度比较
                    const partialMealLimitRulesChanged = newPartialMealLimitRules.length !== currentPartialMealLimitRules.length || newPartialMealLimitRules !== currentPartialMealLimitRules;

                    // 检查是否需要更新
                    const newPartialMealLimitEnabled = newVal.partialMealLimitEnabled !== undefined ? newVal.partialMealLimitEnabled : false;
                    const partialMealLimitEnabledChanged = this.localValue.partialMealLimitEnabled !== newPartialMealLimitEnabled;
                    const needsUpdate =
                        this.localValue.enableOrderPurchaseLimit !== (newVal.enableOrderPurchaseLimit || false) ||
                        this.localValue.totalQuantityLimitType !== (newVal.totalQuantityLimitType || 'unlimited') ||
                        this.localValue.totalQuantityLimitRule !== (newVal.totalQuantityLimitRule || 'byPerson') ||
                        this.localValue.totalQuantityLimitValue !== (newVal.totalQuantityLimitValue || null) ||
                        partialMealLimitRulesChanged ||
                        partialMealLimitEnabledChanged;

                    if (needsUpdate) {
                        this.localValue = {
                            enableOrderPurchaseLimit: newVal.enableOrderPurchaseLimit || false,
                            totalQuantityLimitType: newVal.totalQuantityLimitType || 'unlimited',
                            totalQuantityLimitRule: newVal.totalQuantityLimitRule || 'byPerson',
                            totalQuantityLimitValue: newVal.totalQuantityLimitValue || null,
                            partialMealLimitRules: newPartialMealLimitRules,
                            partialMealLimitEnabled: newPartialMealLimitEnabled
                        };
                        // 如果开关关闭，清除错误提示
                        if (!this.localValue.enableOrderPurchaseLimit) {
                            this.errorMessage = '';
                        }
                    }
                }
            }
        }
    },
    created() {
        // 初始化总份数限制值输入框 Hook
        this.totalQuantityLimitValueHook = useIntegerInput({
            formData: this.localValue,
            fieldName: 'totalQuantityLimitValue',
            options: {
                min: 1,
                max: 9999,
                maxLength: 4,
                onChange: (value) => {
                    // 清除错误提示并触发验证
                    this.$nextTick(() => {
                        const observer = this.$refs.orderPurchaseLimitObserver;
                        if (observer && observer.validate) {
                            observer.validate({ silent: false });
                        }
                    });
                    this.handleChange();
                }
            },
            vm: this
        });
    },
    methods: {
        // 判断保存按钮是否应该被禁用（方法形式，接收 invalid 参数）
        isSaveButtonDisabled(invalid) {
            // 如果有自定义错误信息（如部分餐品限购规则验证失败），禁用保存按钮
            if (this.errorMessage) {
                return true;
            }
            // 如果开启了订单限购，且总份数限制相关验证失败，禁用保存按钮
            if (this.localValue.enableOrderPurchaseLimit && this.showTotalQuantityLimit && this.localValue.totalQuantityLimitType === 'limited' && !!this.localValue.totalQuantityLimitRule) {
                return invalid;
            }
            return false;
        },
        handleChange(isSwitchChange = false) {
            // 清除错误提示
            this.errorMessage = '';

            // switch 切换时，只更新数据，不触发保存接口
            // 只有点击保存按钮时才调用接口
            this.$emit('input', { ...this.localValue });
        },

        // 处理点餐总份数限制类型变化
        handleTotalQuantityLimitTypeChange(value) {
            if (value === 'unlimited') {
                // 如果选择不限制，清空相关字段
                this.localValue.totalQuantityLimitRule = null;
                this.localValue.totalQuantityLimitValue = null;
            } else if (value === 'limited') {
                // 如果选择限制所有餐品总份数，默认选择按人数限制
                if (!this.localValue.totalQuantityLimitRule) {
                    this.localValue.totalQuantityLimitRule = 'byPerson';
                }
            }
            this.handleChange();
        },

        // 处理总份数限制规则变化
        handleTotalQuantityLimitRuleChange(value) {
            // 切换限制规则时，清空输入值
            this.localValue.totalQuantityLimitValue = null;
            // 立即清空输入框显示值
            if (this.totalQuantityLimitValueHook && this.totalQuantityLimitValueHook.displayValue) {
                this.totalQuantityLimitValueHook.displayValue.set('');
            }
            // 等待 DOM 更新后，再次确保输入框为空并触发验证
            this.$nextTick(() => {
                if (this.totalQuantityLimitValueHook && this.totalQuantityLimitValueHook.updateInput) {
                    this.totalQuantityLimitValueHook.updateInput('');
                }
                // 触发验证重新检查
                const observer = this.$refs.orderPurchaseLimitObserver;
                if (observer && observer.validate) {
                    observer.validate({ silent: false });
                }
            });
            this.handleChange();
        },

        // 总份数限制值失焦时最终验证
        handleTotalQuantityLimitValueBlur() {
            if (this.totalQuantityLimitValueHook && this.totalQuantityLimitValueHook.handleBlur) {
                this.totalQuantityLimitValueHook.handleBlur();
            }
            // 失焦时触发验证
            this.$nextTick(() => {
                const observer = this.$refs.orderPurchaseLimitObserver;
                if (observer && observer.validate) {
                    observer.validate({ silent: false });
                }
            });
        },

        // 总份数限制值输入时清除错误提示
        handleTotalQuantityLimitValueInput() {
            // 处理输入值变化 - cleave 通过 v-model 更新值，这里从 displayValue 获取
            this.$nextTick(() => {
                const displayValue = this.totalQuantityLimitValueDisplay || '';
                const numericValue = displayValue.replace(/[^0-9]/g, '');
                if (numericValue) {
                    const intValue = parseInt(numericValue, 10);
                    // 限制最大值
                    if (intValue > 9999) {
                        if (this.totalQuantityLimitValueHook && this.totalQuantityLimitValueHook.displayValue) {
                            this.totalQuantityLimitValueHook.displayValue.set('9999');
                        }
                        this.localValue.totalQuantityLimitValue = 9999;
                    } else if (intValue >= 1) {
                        this.localValue.totalQuantityLimitValue = intValue;
                    }
                } else {
                    this.localValue.totalQuantityLimitValue = null;
                }
                // 清除错误提示并触发验证
                const observer = this.$refs.orderPurchaseLimitObserver;
                if (observer && observer.validate) {
                    observer.validate({ silent: false });
                }
                this.handleChange();
            });
        },

        // 处理部分餐品限购变化
        handlePartialMealLimitChange(rules) {
            // 清除错误提示
            this.errorMessage = '';
            this.localValue.partialMealLimitRules = rules;
            this.handleChange();

            // 如果有数据，延迟验证以确保数据已更新，然后清除错误提示
            if (rules && Array.isArray(rules) && rules.length > 0) {
                this.$nextTick(() => {
                    // 重新验证，如果数据有效，确保错误提示被清除
                    const result = this.validate();
                    if (result.valid) {
                        this.errorMessage = '';
                    }
                });
            }
        },

        // 处理部分餐品限购 enabled 状态变化
        handlePartialMealLimitEnabledChange(enabled) {
            // 清除错误提示
            this.errorMessage = '';
            this.localValue.partialMealLimitEnabled = enabled;
            this.handleChange();
        },

        // 处理清除错误提示
        handleClearError() {
            // 清除错误提示，并重新验证
            this.errorMessage = '';
            // 延迟验证，确保数据已更新
            this.$nextTick(() => {
                // 重新验证，如果数据有效，错误提示会被清除
                const result = this.validate();
                // 如果验证通过，确保错误提示被清除
                if (result.valid) {
                    this.errorMessage = '';
                }
            });
        },

        // 校验方法，提供给父组件调用
        validate() {
            // 清除之前的错误提示
            this.errorMessage = '';

            // AYCE一期不做：验证总份数限制
            if (
                this.showTotalQuantityLimit &&
                this.localValue.totalQuantityLimitType === 'limited' &&
                this.localValue.totalQuantityLimitRule &&
                (!this.localValue.totalQuantityLimitValue || this.localValue.totalQuantityLimitValue < 1 || this.localValue.totalQuantityLimitValue > 9999)
            ) {
                this.errorMessage = this.$t('pleaseEnterValidNumber');
                return { valid: false, error: this.errorMessage };
            }

            // 验证：如果选择了"设置餐品限购规则"，必须至少添加一条规则
            // 只有当选择了"设置餐品限购规则"（partialMealLimitEnabled = true）时才进行验证
            if (this.localValue.partialMealLimitEnabled) {
                // 从 PartialMealLimit 组件获取最新的限购规则
                // 优先使用子组件中的最新数据，因为子组件中的数据是最新的（包括用户刚刚输入的数量）
                let currentLimitRules = [];
                if (this.$refs.partialMealLimit && this.$refs.partialMealLimit.limitRules) {
                    currentLimitRules = this.$refs.partialMealLimit.limitRules;
                } else {
                    // 如果子组件不存在，使用 localValue 中的数据
                    currentLimitRules = this.localValue.partialMealLimitRules || [];
                }

                // 检查是否有有效的限购规则（至少有一条规则且数量大于0）
                const validRules = currentLimitRules.filter((rule) => {
                    // 检查规则是否存在
                    if (!rule) {
                        return false;
                    }

                    // 检查数量是否存在且大于0
                    // 优先使用 quantity 字段，如果不存在或无效，则尝试从 quantityDisplay 解析
                    let quantity = rule.quantity;

                    // 如果 quantity 不存在或无效，尝试从 quantityDisplay 解析
                    if (quantity === null || quantity === undefined || quantity === '') {
                        const displayValue = rule.quantityDisplay || '';
                        if (displayValue) {
                            // 移除格式化字符（如逗号），只保留数字
                            const numericValue = displayValue.replace(/[^0-9]/g, '');
                            if (numericValue) {
                                quantity = parseInt(numericValue, 10);
                            }
                        }
                    }

                    // 处理字符串类型的 quantity
                    if (typeof quantity === 'string') {
                        // 移除可能的格式化字符（如逗号）
                        quantity = quantity.replace(/,/g, '');
                    }

                    // 转换为数字
                    quantity = Number(quantity);

                    // 验证数量
                    if (isNaN(quantity) || quantity <= 0) {
                        console.log('验证失败 - 数量无效:', {
                            rule,
                            quantity: rule.quantity,
                            quantityDisplay: rule.quantityDisplay,
                            convertedQuantity: quantity
                        });
                        return false;
                    }

                    // 检查 items 是否存在且有值
                    if (!rule.items || !Array.isArray(rule.items) || rule.items.length === 0) {
                        console.log('验证失败 - items 无效:', { rule, items: rule.items });
                        return false;
                    }

                    return true;
                });

                console.log('验证结果:', {
                    totalRules: currentLimitRules.length,
                    validRules: validRules.length,
                    rules: currentLimitRules.map((r) => ({
                        quantity: r.quantity,
                        quantityDisplay: r.quantityDisplay,
                        quantityType: typeof r.quantity,
                        itemsLength: r.items ? r.items.length : 0
                    }))
                });

                if (validRules.length === 0) {
                    this.errorMessage = this.$t('pleaseAddAtLeastOneLimitRule');
                    return { valid: false, error: this.errorMessage };
                }
            }

            return { valid: true };
        },

        // 保存订单限购设置
        handleSave({ showSubmitLoading }) {
            // 确保数据同步：等待下一个事件循环，确保所有输入框的失焦事件已处理
            this.$nextTick(() => {
                // 调用校验方法
                const result = this.validate();
                if (!result.valid) {
                    return; // 校验失败，显示错误信息，不触发保存
                }

                // 从 PartialMealLimit 组件获取最新的限购规则
                const updatedData = { ...this.localValue };
                if (this.$refs.partialMealLimit && this.$refs.partialMealLimit.limitRules) {
                    // 深拷贝 limitRules 避免引用问题导致的循环更新
                    updatedData.partialMealLimitRules = this.$refs.partialMealLimit.limitRules.map((rule) => ({
                        ...rule
                    }));
                }

                // 将数据传递给父组件，由父组件调用接口（需要校验）
                this.$emit('save', { ...updatedData, _skipValidation: false, showSubmitLoading });
            });
        }
    }
};
</script>

<style lang="scss" scoped>
.order-purchase-limit-content {
    padding: 16px;
    border-radius: 4px;
}

.error-message {
    color: #dc3545;
    font-size: 13px;
    line-height: 1.5;
}
</style>
