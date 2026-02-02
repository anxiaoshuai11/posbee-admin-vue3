<template>
    <div class="default-card mt-12 p-20">
        <validation-observer ref="timeLimitObserver" #default="{ invalid }">
            <b-form-group>
                <div class="d-flex color333 flex-start">
                    <LineTitle :title="$t('timeLimit')"></LineTitle>
                    <b-form-checkbox class="ml-1" v-model="localValue.enableTimeLimit" name="check-button" switch inline @change="handleChange(true)"></b-form-checkbox>
                </div>
                <div v-if="localValue.enableTimeLimit" style="padding: 16px">
                    <validation-provider #default="{ errors }" :name="$t('orderingDuration')" rules="required|positive|integer|between:1,999" vid="orderingDuration">
                        <div class="d-flex align-items-center mt-1">
                            <div class="color333 mr-1" style="min-width: 100px">
                                {{ $t('orderingDuration') }}
                                <span class="text-danger">*</span>
                            </div>
                            <b-input-group :append="$t('minutes')" class="input-group-merge w-220">
                                <b-form-input
                                    type="number"
                                    v-model.number="localValue.orderingDuration"
                                    :placeholder="$t('minutes')"
                                    :min="1"
                                    :max="999"
                                    @keypress="handleKeypress"
                                    @input="handleOrderingDurationInput"
                                    @blur="handleOrderingDurationBlur"
                                />
                            </b-input-group>
                        </div>
                        <div class="error-message-container">
                            <small class="text-danger">{{ errors[0] }}</small>
                            <small v-if="errors.orderingDuration && !errors[0]" class="text-danger">{{ errors.orderingDuration }}</small>
                        </div>
                    </validation-provider>
                    <validation-provider
                        ref="countdownReminderProvider"
                        #default="{ errors }"
                        :name="$t('orderingCountdownReminder')"
                        rules="countdownReminderLessThanDuration"
                        vid="countdownReminder"
                    >
                        <div class="d-flex align-items-center mt-2">
                            <div class="color333 mr-1" style="min-width: 100px">{{ $t('orderingCountdownReminder') }}</div>
                            <b-input-group :append="$t('minutes')" class="input-group-merge w-220">
                                <b-form-input
                                    type="number"
                                    v-model.number="localValue.countdownReminder"
                                    :placeholder="$t('minutes')"
                                    :min="1"
                                    :max="999"
                                    @keypress="handleKeypress"
                                    @input="handleCountdownReminderInput"
                                    @blur="handleCountdownReminderBlur"
                                />
                            </b-input-group>
                        </div>
                        <div class="error-message-container">
                            <small class="text-danger">{{ errors[0] }}</small>
                        </div>
                    </validation-provider>
                </div>
                <SubmitButton class="w-120 mt-4" :loading.sync="saveLoading" :disabled="invalid && localValue.enableTimeLimit" @click="handleSave" :text="$t('save')" />
            </b-form-group>
        </validation-observer>
    </div>
</template>

<script>
import { extend } from 'vee-validate';
import SubmitButton from '@/components/SubmitButton/SubmitButton.vue';

export default {
    name: 'TimeLimit',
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
                enableTimeLimit: false,
                orderingDuration: null,
                countdownReminder: null
            },
            // 错误提示
            errors: {
                orderingDuration: ''
            },
            saveLoading: false // 保存按钮的loading状态
        };
    },
    watch: {
        value: {
            immediate: true,
            deep: true,
            handler(newVal) {
                if (newVal) {
                    // 更新 localValue 的属性，而不是重新赋值整个对象，以保持 Hook 中的 formData 引用有效
                    this.localValue.enableTimeLimit = newVal.enableTimeLimit || false;
                    const oldOrderingDuration = this.localValue.orderingDuration;
                    const oldCountdownReminder = this.localValue.countdownReminder;

                    this.localValue.orderingDuration = newVal.orderingDuration || null;
                    // 如果 countdownReminder 为 null、undefined 或 0，显示为空字符串；否则使用原值
                    if (newVal.countdownReminder === null || newVal.countdownReminder === undefined || newVal.countdownReminder === 0) {
                        this.localValue.countdownReminder = '';
                    } else {
                        this.localValue.countdownReminder = newVal.countdownReminder;
                    }
                }
            }
        }
    },
    mounted() {
        // 注册自定义验证规则：倒计时提醒必须小于点餐时长（不能等于）
        extend('countdownReminderLessThanDuration', {
            validate: (value) => {
                // 如果点餐时长未设置，则通过验证
                if (!this.localValue.orderingDuration) {
                    return true;
                }

                // 检查倒计时提醒的值
                const reminderValue = this.localValue.countdownReminder;

                // 如果倒计时提醒有值，必须小于点餐时长（不能等于）
                if (reminderValue && reminderValue >= this.localValue.orderingDuration) {
                    return false;
                }

                // 如果倒计时提醒为空或小于点餐时长，则通过验证
                return true;
            },
            message: this.$t('countdownReminderMustLessThanDuration')
        });
    },
    methods: {
        handleChange(isSwitchChange = false) {
            // switch 切换时，只更新数据，不触发保存接口
            // 只有点击保存按钮时才调用接口
            this.$emit('input', { ...this.localValue });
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

        // 点餐时长输入处理
        handleOrderingDurationInput(event) {
            // 清除错误提示
            this.errors.orderingDuration = '';
            // 处理输入值变化
            this.$nextTick(() => {
                let value = this.localValue.orderingDuration;
                // 如果输入值包含小数点，移除小数点部分
                if (typeof value === 'string' && value.includes('.')) {
                    value = value.split('.')[0];
                    this.localValue.orderingDuration = value === '' ? null : Number(value);
                }
                // 处理空值或无效值
                if (value === '' || value === null || value === undefined) {
                    this.localValue.orderingDuration = null;
                } else {
                    // 确保是数字类型
                    const intValue = Number(value);
                    // 限制范围
                    if (intValue > 999) {
                        this.localValue.orderingDuration = 999;
                    } else if (intValue < 1) {
                        // 输入0或负数时，设置为null
                        this.localValue.orderingDuration = null;
                    } else {
                        this.localValue.orderingDuration = intValue;
                    }
                }
                // 触发倒计时提醒的验证重新检查
                const provider = this.$refs.countdownReminderProvider;
                if (provider && provider.validate) {
                    provider.validate({ silent: false });
                }
                const observer = this.$refs.timeLimitObserver;
                if (observer && observer.validate) {
                    observer.validate({ silent: false });
                }
                this.handleChange();
            });
        },

        // 点餐时长失焦时最终验证
        handleOrderingDurationBlur() {
            // 失焦时验证值是否在有效范围内
            if (this.localValue.orderingDuration !== null && (this.localValue.orderingDuration < 1 || this.localValue.orderingDuration > 999)) {
                this.localValue.orderingDuration = null;
            }
            // 触发验证
            this.$nextTick(() => {
                const observer = this.$refs.timeLimitObserver;
                if (observer && observer.validate) {
                    observer.validate({ silent: false });
                }
            });
        },

        // 倒计时提醒输入时触发验证
        handleCountdownReminderInput(event) {
            // 处理输入值变化
            this.$nextTick(() => {
                let value = this.localValue.countdownReminder;
                // 如果输入值包含小数点，移除小数点部分
                if (typeof value === 'string' && value.includes('.')) {
                    value = value.split('.')[0];
                    this.localValue.countdownReminder = value === '' ? null : Number(value);
                }
                // 处理空值或无效值
                if (value === '' || value === null || value === undefined) {
                    this.localValue.countdownReminder = null;
                } else {
                    // 确保是数字类型
                    const intValue = Number(value);
                    // 限制范围
                    if (intValue > 999) {
                        this.localValue.countdownReminder = 999;
                    } else if (intValue < 1) {
                        // 输入0或负数时，设置为null
                        this.localValue.countdownReminder = null;
                    } else {
                        this.localValue.countdownReminder = intValue;
                    }
                }
                // 先触发单个字段的验证
                const provider = this.$refs.countdownReminderProvider;
                if (provider && provider.validate) {
                    provider.validate({ silent: false });
                }
                // 再触发整个表单的验证
                const observer = this.$refs.timeLimitObserver;
                if (observer && observer.validate) {
                    observer.validate({ silent: false });
                }
                this.handleChange();
            });
        },

        // 倒计时提醒失焦时最终验证
        handleCountdownReminderBlur() {
            // 失焦时验证值是否在有效范围内
            if (this.localValue.countdownReminder !== null && (this.localValue.countdownReminder < 1 || this.localValue.countdownReminder > 999)) {
                this.localValue.countdownReminder = null;
            }
            // 失焦时也触发验证
            this.$nextTick(() => {
                const provider = this.$refs.countdownReminderProvider;
                if (provider && provider.validate) {
                    provider.validate({ silent: false });
                }
                const observer = this.$refs.timeLimitObserver;
                if (observer && observer.validate) {
                    observer.validate({ silent: false });
                }
            });
        },

        // 校验方法，提供给父组件调用
        validate() {
            // 验证：如果开启了时长限制，必须输入点餐时长（1-999分钟）
            if (this.localValue.enableTimeLimit) {
                if (!this.localValue.orderingDuration || this.localValue.orderingDuration < 1 || this.localValue.orderingDuration > 999) {
                    return {
                        valid: false,
                        error: this.$t('pleaseEnterOrderingDurationRange')
                    };
                }
                // 如果填写了倒计时提醒，必须小于点餐时长（不能等于）
                if (this.localValue.countdownReminder && this.localValue.countdownReminder >= this.localValue.orderingDuration) {
                    return {
                        valid: false,
                        error: this.$t('countdownReminderMustLessThanDuration')
                    };
                }
            }

            return { valid: true };
        },

        // 保存时长限制
        handleSave({ showSubmitLoading }) {
            // 调用校验方法
            const result = this.validate();
            if (!result.valid) {
                this.$message.show({
                    title: result.error,
                    icon: 'none',
                    variant: 'secondary'
                });
                return; // 校验失败，显示错误信息，不触发保存
            }

            // 校验通过，将数据传递给父组件，由父组件调用接口
            this.$emit('save', { ...this.localValue, _skipValidation: false, showSubmitLoading });
        }
    }
};
</script>

<style lang="scss" scoped>
.error-message-container {
    line-height: 20px;
    min-height: 0;
}
</style>
