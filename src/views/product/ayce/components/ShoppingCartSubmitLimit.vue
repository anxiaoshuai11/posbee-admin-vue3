<template>
    <div class="default-card mt-12 p-20">
        <b-form-group>
            <div class="d-flex color333 flex-start">
                <LineTitle :title="$t('shoppingCartSubmitLimit')"></LineTitle>
                <b-form-checkbox class="ml-1" v-model="localValue.enableShoppingCartSubmitLimit" name="check-button" switch inline @change="handleChange(true)"></b-form-checkbox>
            </div>
            <validation-observer ref="shoppingCartLimitObserver" #default="{ invalid }">
                <div v-if="localValue.enableShoppingCartSubmitLimit">
                    <div class="shopping-cart-submit-limit">
                        <!-- 购物车提交规则 -->
                        <div class="mt-2">
                            <div class="color333 mb-12" style="font-weight: 500; font-size: 16px">{{ $t('shoppingCartSubmitRule') }}</div>
                            <b-form-radio-group v-model="localValue.shoppingCartSubmitLimit.submitRule" stacked>
                                <b-form-radio value="byTable" class="mb-8">{{ $t('limitByTable') }}</b-form-radio>
                                <b-form-radio value="byPerson" class="mb-8">{{ $t('limitByPerson') }}</b-form-radio>
                                <b-form-radio value="byTier">{{ $t('limitByTier') }}</b-form-radio>
                            </b-form-radio-group>
                        </div>

                        <!-- 配置内容区域 - 带边框 -->
                        <div class="config-content-wrapper">
                            <!-- 阶梯限制模式 -->
                            <div v-if="localValue.shoppingCartSubmitLimit.submitRule === 'byTier'" class="tier-scroll">
                                <div v-for="(tier, idx) in localValue.shoppingCartSubmitLimit.tiers" :key="idx" class="mb-16">
                                    <div class="d-flex justify-content-between align-items-center mb-12">
                                        <div style="font-weight: 500; font-size: 16px">{{ $t('tier') }} {{ idx + 1 }}</div>
                                        <div v-if="idx === localValue.shoppingCartSubmitLimit.tiers.length - 1 && idx > 0">
                                            <b-button size="sm" variant="outline" class="delete-btn" @click="removeTier(idx)">{{ $t('delete') }}</b-button>
                                        </div>
                                    </div>

                                    <div class="tier-range-grid mb-8">
                                        <div class="min-col">
                                            <b-input-group :append="$t('minLabel')" class="input-group-merge" style="width: 160px">
                                                <b-form-input :value="tier.min" disabled />
                                            </b-input-group>
                                        </div>
                                        <div class="tilde-col">~</div>
                                        <div class="max-col">
                                            <validation-provider
                                                :ref="'tierMax_' + idx"
                                                #default="{ errors }"
                                                :name="$t('maxGuests')"
                                                :rules="`required|positive|integer|between:${tier.min},99`"
                                                :vid="'tierMax_' + idx"
                                            >
                                                <div>
                                                    <b-input-group :append="$t('maxLabel')" class="input-group-merge" style="width: 200px">
                                                        <b-form-input
                                                            type="number"
                                                            v-model.number="tier.max"
                                                            :min="tier.min"
                                                            :max="99"
                                                            :disabled="idx !== localValue.shoppingCartSubmitLimit.tiers.length - 1"
                                                            @keypress="handleKeypress"
                                                            @input="handleTierMaxInput(idx)"
                                                            @blur="handleTierMaxBlur && handleTierMaxBlur(idx)"
                                                            :ref="'tierMax_' + idx"
                                                        />
                                                    </b-input-group>
                                                </div>
                                                <small class="text-danger">{{ tier.maxError || (errors[0] ? $t('pleaseFillMaxGuestNumber') : '') }}</small>
                                            </validation-provider>
                                        </div>
                                    </div>

                                    <div class="mt-8">
                                        <div class="color333 mb-8" style="font-weight: 500">{{ $t('limitSingleSubmitQuantity') }}</div>
                                        <b-form-radio-group v-model="tier.singleSubmitLimitType" stacked @input="handleTierSingleLimitTypeChange(idx)">
                                            <b-form-radio value="allDishes" class="mb-8">{{ $t('allDishesRestricted') }}</b-form-radio>
                                            <b-form-radio value="unlimited">{{ $t('noRestriction') }}</b-form-radio>
                                        </b-form-radio-group>
                                        <div v-if="tier.singleSubmitLimitType !== 'unlimited'" class="mt-8">
                                            <validation-provider
                                                :ref="'tierSingleSubmitQuantity_' + idx"
                                                #default="{ errors }"
                                                :name="$t('singleSubmitQuantity')"
                                                :rules="`required|positive|integer|between:1,999`"
                                                :vid="'tierSingleSubmitQuantity_' + idx"
                                            >
                                                <div class="d-flex align-items-center">
                                                    <b-input-group :append="$t('portionsPerSubmit')" class="input-group-merge" style="width: 300px">
                                                        <b-form-input
                                                            type="number"
                                                            v-model.number="tier.singleSubmitQuantity"
                                                            :placeholder="$t('enterNumber')"
                                                            :min="1"
                                                            :max="999"
                                                            @keypress="handleKeypress"
                                                            @input="handleTierSingleQuantityInput(idx)"
                                                            @blur="handleTierSingleQuantityBlur(idx)"
                                                        />
                                                    </b-input-group>
                                                </div>
                                                <small class="text-danger">{{ errors[0] ? $t('pleaseFillLimitPortions') : '' }}</small>
                                            </validation-provider>
                                        </div>
                                    </div>

                                    <div class="mt-12">
                                        <div class="color333 mb-8" style="font-weight: 500">{{ $t('limitSubmitInterval') }}</div>
                                        <b-form-radio-group v-model="tier.submitIntervalLimitType" stacked @input="handleTierIntervalLimitTypeChange(idx)">
                                            <b-form-radio value="limited" class="mb-8">{{ $t('setRestrictionRule') }}</b-form-radio>
                                            <b-form-radio value="unlimited">{{ $t('noRestriction') }}</b-form-radio>
                                        </b-form-radio-group>

                                        <div v-if="tier.submitIntervalLimitType === 'limited'" class="mt-8">
                                            <validation-provider
                                                :ref="'tierSubmitInterval_' + idx"
                                                #default="{ errors }"
                                                :name="$t('submitInterval')"
                                                :rules="`required|positive|integer|between:1,99`"
                                                :vid="'tierSubmitInterval_' + idx"
                                            >
                                                <div class="d-flex align-items-center">
                                                    <b-input-group :append="$t('minutesPerSubmit')" class="input-group-merge" style="width: 300px">
                                                        <b-form-input
                                                            type="number"
                                                            v-model.number="tier.submitInterval"
                                                            :placeholder="$t('enterNumber')"
                                                            :min="1"
                                                            :max="99"
                                                            @keypress="handleKeypress"
                                                            @input="handleTierIntervalInput(idx)"
                                                            @blur="handleTierIntervalBlur(idx)"
                                                        />
                                                    </b-input-group>
                                                </div>
                                                <small class="text-danger">{{ errors[0] ? $t('pleaseFillIntervalMinutes') : '' }}</small>
                                            </validation-provider>
                                        </div>
                                    </div>

                                    <hr v-if="idx !== localValue.shoppingCartSubmitLimit.tiers.length - 1" />
                                </div>

                                <div class="d-flex align-items-center mt-12 mb-12" v-if="localValue.shoppingCartSubmitLimit.tiers.length < 10">
                                    <b-button variant="primary" class="add-btn" @click="addTier" :disabled="lastTierIsMaxFull">
                                        <i class="el-icon-plus mr-8"></i>
                                        {{ $t('addTier') }}
                                    </b-button>
                                </div>
                                <div class="mb-16" style="font-size: 14px; line-height: 1.5">
                                    <div class="text-muted">• {{ $t('tierAddNote1') }}</div>
                                    <div class="text-muted">• {{ $t('tierAddNote2') }}</div>
                                </div>
                            </div>

                            <!-- 非阶梯模式，保持原有交互 -->
                            <div v-else>
                                <!-- 限制单次提交份数 -->
                                <div>
                                    <div class="color333 mb-12" style="font-weight: 500; font-size: 16px">{{ $t('limitSingleSubmitQuantity') }}</div>
                                    <b-form-radio-group v-model="localValue.shoppingCartSubmitLimit.singleSubmitLimitType" stacked @input="handleSingleSubmitLimitTypeChange">
                                        <b-form-radio value="allDishes" class="mb-8">
                                            {{ $t('allDishesRestricted') }}
                                        </b-form-radio>
                                        <b-form-radio value="unlimited">{{ $t('noRestriction') }}</b-form-radio>
                                    </b-form-radio-group>
                                    <!-- 输入框 -->
                                    <div v-if="localValue.shoppingCartSubmitLimit.singleSubmitLimitType !== 'unlimited'" class="mt-12">
                                        <validation-provider
                                            ref="singleSubmitQuantityProvider"
                                            #default="{ errors }"
                                            :name="$t('singleSubmitQuantity')"
                                            :rules="`required|positive|integer|between:1,999`"
                                            vid="singleSubmitQuantity"
                                        >
                                            <div class="d-flex align-items-center">
                                                <b-input-group
                                                    :append="localValue.shoppingCartSubmitLimit.submitRule === 'byPerson' ? $t('portionsPerPersonTime') : $t('portionsPerSubmit')"
                                                    class="input-group-merge"
                                                    style="width: 300px"
                                                >
                                                    <b-form-input
                                                        type="number"
                                                        v-model.number="localValue.shoppingCartSubmitLimit.singleSubmitQuantity"
                                                        :placeholder="$t('enterNumber')"
                                                        :min="1"
                                                        :max="999"
                                                        @keypress="handleKeypress"
                                                        @input="handleSingleSubmitQuantityInput"
                                                        @blur="handleSingleSubmitQuantityBlur"
                                                    />
                                                </b-input-group>
                                            </div>
                                            <small class="text-danger">{{ errors[0] ? $t('pleaseFillLimitPortions') : singleSubmitQuantityError }}</small>
                                        </validation-provider>
                                    </div>
                                </div>

                                <!-- 限制两次提交间隔 -->
                                <div class="mt-20">
                                    <div class="color333 mb-12" style="font-weight: 500; font-size: 16px">{{ $t('limitSubmitInterval') }}</div>
                                    <b-form-radio-group v-model="localValue.shoppingCartSubmitLimit.submitIntervalLimitType" stacked @input="handleSubmitIntervalLimitTypeChange">
                                        <b-form-radio value="limited" class="mb-8">{{ $t('setRestrictionRule') }}</b-form-radio>
                                        <b-form-radio value="unlimited">{{ $t('noRestriction') }}</b-form-radio>
                                    </b-form-radio-group>
                                    <!-- 输入框 -->
                                    <div v-if="localValue.shoppingCartSubmitLimit.submitIntervalLimitType === 'limited'" class="mt-12">
                                        <validation-provider
                                            ref="submitIntervalProvider"
                                            #default="{ errors }"
                                            :name="$t('submitInterval')"
                                            :rules="`required|positive|integer|between:1,99`"
                                            vid="submitInterval"
                                        >
                                            <div class="d-flex align-items-center">
                                                <b-input-group :append="$t('minutesPerSubmit')" class="input-group-merge" style="width: 300px">
                                                    <b-form-input
                                                        type="number"
                                                        v-model.number="localValue.shoppingCartSubmitLimit.submitInterval"
                                                        :placeholder="$t('enterNumber')"
                                                        :min="1"
                                                        :max="99"
                                                        @keypress="handleKeypress"
                                                        @input="handleSubmitIntervalInput"
                                                        @blur="handleSubmitIntervalBlur"
                                                    />
                                                </b-input-group>
                                            </div>
                                            <small class="text-danger">{{ errors[0] ? $t('pleaseFillIntervalMinutes') : submitIntervalError }}</small>
                                        </validation-provider>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <SubmitButton class="w-120 mt-4" :loading.sync="saveLoading" :disabled="invalid && localValue.enableShoppingCartSubmitLimit" @click="handleSave" :text="$t('save')" />
            </validation-observer>
        </b-form-group>
    </div>
</template>

<script>
import { convertSecondsToMinutes } from '@/utils/time';
import SubmitButton from '@/components/SubmitButton/SubmitButton.vue';
export default {
    name: 'ShoppingCartSubmitLimit',
    components: {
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
            localValue: {
                enableShoppingCartSubmitLimit: false,
                shoppingCartSubmitLimit: {
                    submitRule: 'byTable', // 'byTable' | 'byPerson' 默认按桌限制
                    singleSubmitLimitType: 'allDishes', // 'allDishes' | 'unlimited'
                    singleSubmitQuantity: null, // 1-999
                    submitIntervalLimitType: 'unlimited', // 'limited' | 'unlimited'
                    submitInterval: null, // 1-99
                    tiers: [] // 阶梯数据，延迟初始化为数组，避免模板中访问 undefined.length 报错
                }
            },
            isInternalUpdate: false,
            // 校验错误提示
            singleSubmitQuantityError: '',
            submitIntervalError: '',
            saveLoading: false // 保存按钮的loading状态
        };
    },
    watch: {
        value: {
            handler(newVal) {
                // 如果是内部更新触发的，不处理
                if (this.isInternalUpdate) {
                    return;
                }
                if (newVal) {
                    // 更新 localValue 的属性
                    this.localValue.enableShoppingCartSubmitLimit = newVal.enableShoppingCartSubmitLimit || false;
                    this.localValue.shoppingCartSubmitLimit.submitRule = newVal.shoppingCartSubmitLimit?.submitRule || 'byTable';
                    this.localValue.shoppingCartSubmitLimit.singleSubmitLimitType = newVal.shoppingCartSubmitLimit?.singleSubmitLimitType || 'allDishes';
                    this.localValue.shoppingCartSubmitLimit.singleSubmitQuantity = newVal.shoppingCartSubmitLimit?.singleSubmitQuantity || null;
                    this.localValue.shoppingCartSubmitLimit.submitIntervalLimitType = newVal.shoppingCartSubmitLimit?.submitIntervalLimitType || 'unlimited';
                    this.localValue.shoppingCartSubmitLimit.submitInterval = newVal.shoppingCartSubmitLimit?.submitInterval || null;
                    // 如果父组件传入了 tiers（用于阶梯模式），同步到 localValue，兼容后端返回的不同字段名
                    const incomingTiers = newVal.shoppingCartSubmitLimit?.tiers;
                    if (Array.isArray(incomingTiers)) {
                        this.localValue.shoppingCartSubmitLimit.tiers = incomingTiers.map((tier) => ({
                            min: tier.min !== undefined && tier.min !== null ? tier.min : tier.minPeople || 1,
                            // 处理后端可能返回 0 的情况：在 UI 上不应显示 0，改为展示为空字符串 ''
                            max: (function () {
                                const raw = tier.max !== undefined && tier.max !== null ? tier.max : tier.maxPeople !== undefined && tier.maxPeople !== null ? tier.maxPeople : null;
                                return raw === 0 ? '' : raw;
                            })(),
                            singleSubmitLimitType: tier.singleSubmitLimitType || (tier.totalOnceLimitType === 1 ? 'allDishes' : 'unlimited') || 'unlimited',
                            singleSubmitQuantity: tier.singleSubmitQuantity ?? tier.totalOnceLimitValue ?? null,
                            submitIntervalLimitType: tier.submitIntervalLimitType || (tier.submitIntervalMinutes ? 'limited' : 'unlimited') || 'unlimited',
                            // 接受来自后端的 submitIntervalMinutes（秒）或 submitInterval（分钟），优先使用分钟值
                            submitInterval:
                                tier.submitInterval ??
                                (tier.submitIntervalMinutes !== undefined && tier.submitIntervalMinutes !== null ? convertSecondsToMinutes(tier.submitIntervalMinutes) : null) ??
                                null,
                            maxError: '',
                            singleSubmitQuantityError: '',
                            submitIntervalError: '',
                            tierIndex: tier.tierIndex ?? null,
                            // 后端返回的唯一 id（数据库主键），保留用于保存时回传
                            id: tier.id ?? null,
                            // 保留后端返回的 configId，保存时需要回传对应档位的 configId
                            configId: tier.configId ?? null
                        }));
                    }
                }
            },
            // 不做 deep 监听，避免深度变更导致循环回流；只在引用发生变化时处理（父组件通过 v-model 传入新的对象）
            deep: false,
            immediate: true
        }
    },
    computed: {
        // 当最后一档的最大人数为 99 时，表示已达上限，不允许继续添加阶梯
        lastTierIsMaxFull() {
            const tiers = this.localValue.shoppingCartSubmitLimit.tiers || [];
            if (!tiers || tiers.length === 0) return false;
            const last = tiers[tiers.length - 1];
            return Number(last.max) === 99;
        }
    },
    mounted() {
        // 监听 submitRule，如果切换到阶梯模式，确保至少有一档阶梯（不触发校验）
        this.$watch(() => this.localValue.shoppingCartSubmitLimit.submitRule, this.onSubmitRuleChange, { immediate: true, deep: false });
    },
    methods: {
        /**
         * 监听 localValue.shoppingCartSubmitLimit 的变化，触发验证（抽离成方法以便在 mounted 中引用）
         */
        onLocalShoppingCartSubmitLimitChange() {
            this.$nextTick(() => {
                const observer = this.$refs.shoppingCartLimitObserver;
                if (observer && observer.validate) {
                    observer.validate({ silent: false });
                }
            });
        },

        /**
         * 监听 submitRule 的变化，确保切换到阶梯模式时至少有一档阶梯
         * @param {string} val
         */
        onSubmitRuleChange(val) {
            // 切换规则时清除全局非阶梯的自定义错误提示，避免切换选项立刻显示此前的失焦错误
            this.singleSubmitQuantityError = '';
            this.submitIntervalError = '';
            // 重置 validation-observer 中的校验错误（如果存在），不触发校验
            this.$nextTick(() => {
                const observer = this.$refs.shoppingCartLimitObserver;
                if (observer && observer.reset) {
                    observer.reset();
                }
                // 同步重置单独的 provider，确保切换规则时不显示任意残留的字段错误
                const singleProv = this.$refs.singleSubmitQuantityProvider;
                if (singleProv && singleProv.reset) {
                    singleProv.reset();
                }
                const intervalProv = this.$refs.submitIntervalProvider;
                if (intervalProv && intervalProv.reset) {
                    intervalProv.reset();
                }
            });

            if (val === 'byTier') {
                if (!Array.isArray(this.localValue.shoppingCartSubmitLimit.tiers) || this.localValue.shoppingCartSubmitLimit.tiers.length === 0) {
                    // 初始化第一档阶梯，min 固定为 1
                    this.localValue.shoppingCartSubmitLimit.tiers = [
                        {
                            min: 1,
                            max: null,
                            singleSubmitLimitType: 'unlimited',
                            singleSubmitQuantity: null,
                            submitIntervalLimitType: 'unlimited',
                            submitInterval: null,
                            maxError: '',
                            singleSubmitQuantityError: '',
                            submitIntervalError: '',
                            // 新增档位时未在后端创建，显式置为 null，避免被误传为旧值
                            id: null,
                            configId: null
                        }
                    ];
                }
            }
        },
        handleChange(isSwitchChange = false) {
            // 清除错误提示
            this.singleSubmitQuantityError = '';
            this.submitIntervalError = '';

            // switch 切换时，只更新数据，不触发保存接口
            // 只有点击保存按钮时才调用接口
            // 标记为内部更新，避免 value watcher 在父组件同步回传时引起循环更新
            this.isInternalUpdate = true;
            this.$emit('input', { ...this.localValue });
            this.$nextTick(() => {
                this.isInternalUpdate = false;
            });
        },

        // 阻止输入小数点
        handleKeypress(event) {
            // 阻止输入小数点和小写字母 e（科学计数法）
            const char = String.fromCharCode(event.which);
            if (char === '.' || char === 'e' || char === 'E' || char === '+' || char === '-') {
                event.preventDefault();
                return false;
            }
            return true;
        },

        triggerValidation() {
            this.$nextTick(() => {
                const observer = this.$refs.shoppingCartLimitObserver;
                if (observer && observer.validate) {
                    observer.validate({ silent: false });
                }
            });
        },
        handleSingleSubmitLimitTypeChange(value) {
            this.singleSubmitQuantityError = '';
            // 切换选项时不清空输入框内容，保留用户输入的值
            this.handleChange();
        },
        handleSubmitIntervalLimitTypeChange(value) {
            this.submitIntervalError = '';
            // 切换选项时不清空输入框内容，保留用户输入的值
            this.handleChange();
        },
        /***************** Tier related handlers *****************/
        // 添加一个阶梯（只允许在最后一档完整时添加）
        addTier() {
            const tiers = this.localValue.shoppingCartSubmitLimit.tiers || [];
            const last = tiers[tiers.length - 1];
            this.$nextTick(() => {
                // 清除上一次可能残留的错误提示后再校验
                last.maxError = '';
                const valid = this.validateTierComplete(last);
                if (!valid) {
                    return;
                }
                const newMin = Number(last.max) + 1;
                if (!last.max || isNaN(newMin) || newMin > 99) {
                    last.maxError = this.$t('pleaseFillMaxGuestNumber');
                    return;
                }
                // 创建新阶梯
                const newTier = {
                    min: newMin,
                    max: null,
                    singleSubmitLimitType: 'unlimited',
                    singleSubmitQuantity: null,
                    submitIntervalLimitType: 'unlimited',
                    submitInterval: null,
                    maxError: '',
                    singleSubmitQuantityError: '',
                    submitIntervalError: '',
                    id: null,
                    configId: null
                };

                this.localValue.shoppingCartSubmitLimit.tiers.push(newTier);
                this.handleChange();
                this.triggerValidation();
            });
        },

        // 删除最后一个阶梯（阶梯1 不允许删除）
        removeTier(idx) {
            const tiers = this.localValue.shoppingCartSubmitLimit.tiers || [];
            if (idx !== tiers.length - 1 || idx === 0) {
                return;
            }
            tiers.splice(idx, 1);
            this.handleChange();
            this.triggerValidation();
        },

        // 校验某一档是否完整（用于新增下一档之前）
        validateTierComplete(tier) {
            let ok = true;
            tier.maxError = '';
            tier.singleSubmitQuantityError = '';
            tier.submitIntervalError = '';

            if (tier.max === null || tier.max === '' || tier.max === undefined) {
                // 未填写：提示请先填写最多人数
                tier.maxError = this.$t('pleaseFillMaxGuestNumber');
                ok = false;
            } else {
                const maxV = Number(tier.max);
                if (isNaN(maxV) || maxV > 99) {
                    // 非法数字或超上限
                    tier.maxError = this.$t('pleaseEnterValidNumber');
                    ok = false;
                } else if (maxV < tier.min) {
                    // 最大必须大于或等于最小
                    tier.maxError = this.$t('maxGreaterOrEqualMin');
                    ok = false;
                }
            }

            if (tier.singleSubmitLimitType !== 'unlimited') {
                if (!tier.singleSubmitQuantity || Number(tier.singleSubmitQuantity) < 1) {
                    tier.singleSubmitQuantityError = this.$t('pleaseFillLimitPortions');
                    ok = false;
                }
            }

            if (tier.submitIntervalLimitType === 'limited') {
                if (!tier.submitInterval || Number(tier.submitInterval) < 1) {
                    tier.submitIntervalError = this.$t('pleaseFillIntervalMinutes');
                    ok = false;
                }
            }

            return ok;
        },

        handleTierMaxInput(idx) {
            console.log('tier.max', this.localValue.shoppingCartSubmitLimit.tiers[idx].max);
            const tier = this.localValue.shoppingCartSubmitLimit.tiers[idx];
            tier.maxError = '';
            this.$nextTick(() => {
                let value = tier.max;
                if (typeof value === 'string' && value.includes('.')) {
                    value = value.split('.')[0];
                }
                if (value === '' || value === null || value === undefined) {
                    tier.max = null;
                } else {
                    const intValue = Number(value);
                    if (isNaN(intValue)) {
                        tier.max = null;
                    } else if (intValue > 99) {
                        tier.max = 99;
                    } else {
                        // 不在输入阶段强制清空当小于 min，允许用户输入任意值（仅在校验阶段提示）
                        tier.max = intValue;
                    }
                }
                this.handleChange();
                // 不在输入阶段触发全局校验，避免切换选项时立即显示错误
            });
        },

        handleTierSingleLimitTypeChange(idx) {
            const tier = this.localValue.shoppingCartSubmitLimit.tiers[idx];
            tier.singleSubmitQuantityError = '';
            this.handleChange();
            // 阶梯模式单选框切换时不触发校验，只在失焦或添加阶梯时校验
        },

        handleTierSingleQuantityInput(idx) {
            const tier = this.localValue.shoppingCartSubmitLimit.tiers[idx];
            tier.singleSubmitQuantityError = '';
            this.$nextTick(() => {
                let value = tier.singleSubmitQuantity;
                if (typeof value === 'string' && value.includes('.')) {
                    value = value.split('.')[0];
                    tier.singleSubmitQuantity = value === '' ? null : Number(value);
                }
                if (value === '' || value === null || value === undefined) {
                    tier.singleSubmitQuantity = null;
                } else {
                    const intValue = Number(value);
                    if (intValue > 999) {
                        tier.singleSubmitQuantity = 999;
                    } else if (intValue < 1) {
                        tier.singleSubmitQuantity = null;
                    } else {
                        tier.singleSubmitQuantity = intValue;
                    }
                }
                this.handleChange();
                // 保持仅在失焦或添加阶梯时校验
            });
        },

        handleTierIntervalLimitTypeChange(idx) {
            const tier = this.localValue.shoppingCartSubmitLimit.tiers[idx];
            tier.submitIntervalError = '';
            // 切换到"设置限制规则"时，如果之前值为 0 或 非正数，保持为空（避免输入框显示 0）
            if (tier.submitIntervalLimitType === 'limited') {
                const cur = tier.submitInterval;
                if (cur === 0 || cur === '0' || cur === '' || cur === null || cur === undefined) {
                    tier.submitInterval = null;
                } else {
                    const n = Number(cur);
                    tier.submitInterval = isNaN(n) ? null : n;
                }
            } else {
                // 切换到"不限制"时清空输入值
                tier.submitInterval = null;
            }
            this.handleChange();
            // 阶梯模式单选框切换时不触发校验，只在失焦或添加阶梯时校验
        },

        handleTierIntervalInput(idx) {
            const tier = this.localValue.shoppingCartSubmitLimit.tiers[idx];
            tier.submitIntervalError = '';
            this.$nextTick(() => {
                let value = tier.submitInterval;
                if (typeof value === 'string' && value.includes('.')) {
                    value = value.split('.')[0];
                    tier.submitInterval = value === '' ? null : Number(value);
                }
                if (value === '' || value === null || value === undefined) {
                    tier.submitInterval = null;
                } else {
                    const intValue = Number(value);
                    if (intValue > 99) {
                        tier.submitInterval = 99;
                    } else if (intValue < 1) {
                        tier.submitInterval = null;
                    } else {
                        tier.submitInterval = intValue;
                    }
                }
                this.handleChange();
                // 保持仅在失焦或添加阶梯时校验
            });
        },
        handleTierSingleQuantityBlur(idx) {
            const tier = this.localValue.shoppingCartSubmitLimit.tiers[idx];
            tier.singleSubmitQuantityError = '';
            if (tier.singleSubmitQuantity !== null && (tier.singleSubmitQuantity < 1 || tier.singleSubmitQuantity > 999)) {
                tier.singleSubmitQuantity = null;
            }
            this.handleChange();
            // 仅校验当前字段的 provider，避免触发全表单校验导致其他字段显示错误
            this.$nextTick(() => {
                const prov = this.$refs['tierSingleSubmitQuantity_' + idx];
                if (prov && prov.validate) {
                    prov.validate();
                }
            });
        },

        handleTierIntervalBlur(idx) {
            const tier = this.localValue.shoppingCartSubmitLimit.tiers[idx];
            tier.submitIntervalError = '';
            if (tier.submitInterval !== null && (tier.submitInterval < 1 || tier.submitInterval > 99)) {
                tier.submitInterval = null;
            }
            this.handleChange();
            // 仅校验当前字段的 provider，避免触发全表单校验导致其他字段显示错误
            this.$nextTick(() => {
                const prov = this.$refs['tierSubmitInterval_' + idx];
                if (prov && prov.validate) {
                    prov.validate();
                }
            });
        },
        // 失焦时校验 tier.max
        handleTierMaxBlur(idx) {
            const tier = this.localValue.shoppingCartSubmitLimit.tiers[idx];
            tier.maxError = '';
            if (tier.max === null || tier.max === '' || tier.max === undefined) {
                tier.maxError = this.$t('pleaseFillMaxGuestNumber');
            } else {
                const intValue = Number(tier.max);
                if (isNaN(intValue) || intValue > 99) {
                    tier.maxError = this.$t('pleaseEnterValidNumber');
                } else if (intValue < tier.min) {
                    tier.maxError = this.$t('maxGreaterOrEqualMin');
                }
            }
            this.handleChange();
            // 仅校验当前字段的 provider，避免触发全表单校验导致其他字段显示错误
            this.$nextTick(() => {
                const prov = this.$refs['tierMax_' + idx];
                if (prov && prov.validate) {
                    prov.validate();
                }
            });
        },
        // 单次提交份数输入处理
        handleSingleSubmitQuantityInput() {
            this.singleSubmitQuantityError = '';
            // 处理输入值变化
            this.$nextTick(() => {
                let value = this.localValue.shoppingCartSubmitLimit.singleSubmitQuantity;
                // 如果输入值包含小数点，移除小数点部分
                if (typeof value === 'string' && value.includes('.')) {
                    value = value.split('.')[0];
                    this.localValue.shoppingCartSubmitLimit.singleSubmitQuantity = value === '' ? null : Number(value);
                }
                // 处理空值或无效值
                if (value === '' || value === null || value === undefined) {
                    this.localValue.shoppingCartSubmitLimit.singleSubmitQuantity = null;
                } else {
                    // 确保是数字类型
                    const intValue = Number(value);
                    // 限制范围
                    if (intValue > 999) {
                        this.localValue.shoppingCartSubmitLimit.singleSubmitQuantity = 999;
                    } else if (intValue < 1) {
                        // 输入0或负数时，设置为null
                        this.localValue.shoppingCartSubmitLimit.singleSubmitQuantity = null;
                    } else {
                        this.localValue.shoppingCartSubmitLimit.singleSubmitQuantity = intValue;
                    }
                }
                this.handleChange();
                // 仅在失焦或保存时校验，输入过程中不触发校验
            });
        },
        handleSingleSubmitQuantityBlur() {
            this.singleSubmitQuantityError = '';
            // 失焦时验证值是否在有效范围内
            if (
                this.localValue.shoppingCartSubmitLimit.singleSubmitQuantity !== null &&
                (this.localValue.shoppingCartSubmitLimit.singleSubmitQuantity < 1 || this.localValue.shoppingCartSubmitLimit.singleSubmitQuantity > 999)
            ) {
                this.localValue.shoppingCartSubmitLimit.singleSubmitQuantity = null;
            }
            this.handleChange();
            // 仅校验当前字段的 provider，避免触发全表单校验导致其他字段显示错误
            this.$nextTick(() => {
                const prov = this.$refs.singleSubmitQuantityProvider;
                if (prov && prov.validate) {
                    prov.validate();
                }
            });
        },
        // 提交间隔输入处理
        handleSubmitIntervalInput() {
            this.submitIntervalError = '';
            // 处理输入值变化
            this.$nextTick(() => {
                let value = this.localValue.shoppingCartSubmitLimit.submitInterval;
                // 如果输入值包含小数点，移除小数点部分
                if (typeof value === 'string' && value.includes('.')) {
                    value = value.split('.')[0];
                    this.localValue.shoppingCartSubmitLimit.submitInterval = value === '' ? null : Number(value);
                }
                // 处理空值或无效值
                if (value === '' || value === null || value === undefined) {
                    this.localValue.shoppingCartSubmitLimit.submitInterval = null;
                } else {
                    // 确保是数字类型
                    const intValue = Number(value);
                    // 限制范围
                    if (intValue > 99) {
                        this.localValue.shoppingCartSubmitLimit.submitInterval = 99;
                    } else if (intValue < 1) {
                        // 输入0或负数时，设置为null
                        this.localValue.shoppingCartSubmitLimit.submitInterval = null;
                    } else {
                        this.localValue.shoppingCartSubmitLimit.submitInterval = intValue;
                    }
                }
                this.handleChange();
                // 仅在失焦或保存时校验，输入过程中不触发校验
            });
        },
        handleSubmitIntervalBlur() {
            this.submitIntervalError = '';
            // 失焦时验证值是否在有效范围内
            if (
                this.localValue.shoppingCartSubmitLimit.submitInterval !== null &&
                (this.localValue.shoppingCartSubmitLimit.submitInterval < 1 || this.localValue.shoppingCartSubmitLimit.submitInterval > 99)
            ) {
                this.localValue.shoppingCartSubmitLimit.submitInterval = null;
            }
            this.handleChange();
            // 仅校验当前字段的 provider，避免触发全表单校验导致其他字段显示错误
            this.$nextTick(() => {
                const prov = this.$refs.submitIntervalProvider;
                if (prov && prov.validate) {
                    prov.validate();
                }
            });
        },

        // 校验方法，提供给父组件调用
        validate() {
            // 清除错误提示
            this.singleSubmitQuantityError = '';
            this.submitIntervalError = '';

            // 验证：如果开启了购物车提交限制，需要验证相关字段
            if (this.localValue.enableShoppingCartSubmitLimit) {
                // 如果是阶梯模式，逐档校验
                if (this.localValue.shoppingCartSubmitLimit.submitRule === 'byTier') {
                    const tiers = this.localValue.shoppingCartSubmitLimit.tiers || [];
                    if (!tiers || tiers.length === 0) {
                        return { valid: false, error: this.$t('pleaseFillMaxGuestNumber') };
                    }
                    for (let i = 0; i < tiers.length; i++) {
                        const tier = tiers[i];
                        // 最大人数必须填写且合法
                        if (tier.max === null || tier.max === '' || tier.max === undefined) {
                            tier.maxError = this.$t('pleaseFillMaxGuestNumber');
                            return { valid: false, error: tier.maxError };
                        }
                        const maxV = Number(tier.max);
                        if (isNaN(maxV) || maxV < tier.min || maxV > 99) {
                            tier.maxError = this.$t('pleaseFillMaxGuestNumber');
                            return { valid: false, error: tier.maxError };
                        }
                        // 单次提交份数校验
                        if (tier.singleSubmitLimitType !== 'unlimited') {
                            if (!tier.singleSubmitQuantity || Number(tier.singleSubmitQuantity) < 1) {
                                tier.singleSubmitQuantityError = this.$t('pleaseFillLimitPortions');
                                return { valid: false, error: tier.singleSubmitQuantityError };
                            }
                        }
                        // 间隔分钟数校验
                        if (tier.submitIntervalLimitType === 'limited') {
                            if (!tier.submitInterval || Number(tier.submitInterval) < 1) {
                                tier.submitIntervalError = this.$t('pleaseFillIntervalMinutes');
                                return { valid: false, error: tier.submitIntervalError };
                            }
                        }
                    }
                } else {
                    // 验证单次提交份数
                    if (
                        this.localValue.shoppingCartSubmitLimit.singleSubmitLimitType !== 'unlimited' &&
                        (!this.localValue.shoppingCartSubmitLimit.singleSubmitQuantity ||
                            this.localValue.shoppingCartSubmitLimit.singleSubmitQuantity < 1 ||
                            this.localValue.shoppingCartSubmitLimit.singleSubmitQuantity > 999)
                    ) {
                        this.singleSubmitQuantityError = this.$t('pleaseEnterValidNumber');
                        return {
                            valid: false,
                            error: this.$t('pleaseEnterValidNumber')
                        };
                    }
                    // 验证提交间隔
                    if (
                        this.localValue.shoppingCartSubmitLimit.submitIntervalLimitType === 'limited' &&
                        (!this.localValue.shoppingCartSubmitLimit.submitInterval ||
                            this.localValue.shoppingCartSubmitLimit.submitInterval < 1 ||
                            this.localValue.shoppingCartSubmitLimit.submitInterval > 99)
                    ) {
                        this.submitIntervalError = this.$t('pleaseEnterValidNumber');
                        return {
                            valid: false,
                            error: this.$t('pleaseEnterValidNumber')
                        };
                    }
                }
            }

            return { valid: true };
        },

        // 保存购物车提交限制
        handleSave({ showSubmitLoading }) {
            // 先触发验证以显示 validation-provider 的错误信息
            this.triggerValidation();

            // 调用校验方法（会设置自定义错误信息）
            const result = this.validate();
            if (!result.valid) {
                // 校验失败，错误信息已经在 validate() 中设置，不需要再触发验证
                return; // 校验失败，显示错误信息，不触发保存
            }

            // 校验通过，将数据传递给父组件，由父组件调用接口
            this.$emit('save', { ...this.localValue, _skipValidation: false, showSubmitLoading });
        }
    }
};
</script>

<style lang="scss" scoped>
.shopping-cart-submit-limit {
    .text-muted {
        color: #999;
    }

    .config-content-wrapper {
        border: 1px solid #e0e0e0;
        border-radius: 4px;
        padding: 16px;
        margin-top: 16px;
    }
    .tier-scroll {
        /* 阶梯模式时内容过多限制高度并显示滚动条 */
        max-height: 650px;
        overflow-y: auto;
        padding-right: 8px; /* 给滚动条留出空间，避免内容被遮挡 */
    }
    .input-suffix {
        margin-left: 8px;
        color: #999;
        font-size: 12px;
        padding: 4px 6px;
        border: 1px solid #f0f0f0;
        border-radius: 4px;
        background: #fff;
    }
    .tier-range-grid {
        display: grid;
        grid-template-columns: 160px 24px 200px;
        grid-column-gap: 8px;
        align-items: start;
    }
    .tier-range-grid .tilde-col {
        display: flex;
        align-items: center;
        justify-content: center;
    }
    .tier-range-grid .max-col small {
        display: block;
        margin-top: 6px;
    }
    .delete-btn {
        padding: 8px 18px;
        border-radius: 8px;
        border: 1px solid #e6e6e6;
        background: #fff;
        color: #666;
        box-shadow: none;
        line-height: 1;
    }
    .delete-btn:hover {
        border-color: #ddd;
        color: #333;
        background: #fff;
    }
}
</style>
