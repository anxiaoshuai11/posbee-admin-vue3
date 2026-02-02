/**
 * 倒计时提醒输入框 Hook
 * 用于处理倒计时提醒输入框的验证、限制和格式化
 * 特殊逻辑：必须小于点餐时长
 *
 * @param {Object} options 配置选项
 * @param {Object} options.formData - 表单数据对象
 * @param {String} options.fieldName - 字段名称（默认：'countdownReminder'）
 * @param {String} options.durationFieldName - 点餐时长字段名称（默认：'orderingDuration'）
 * @param {Object} options.options - 输入框配置
 * @param {Number} options.options.min - 最小值（默认：1）
 * @param {Number} options.options.maxLength - 最大输入长度（默认：3）
 * @param {Function} options.options.onChange - 值改变时的回调函数
 * @param {Object} options.vm - Vue 实例（用于访问 $refs, $nextTick, $message, $t）
 * @returns {Object} 返回计算属性、方法和事件处理函数
 */
export default function useCountdownReminderInput({ formData, fieldName = 'countdownReminder', durationFieldName = 'orderingDuration', options = {}, vm }) {
    const { min = 1, maxLength = 3, onChange = null, onError = null, onClearError = null } = options;

    // 防抖定时器
    let debounceTimer = null;

    // 获取输入框的 ref 名称
    const inputRefName = `${fieldName}Input`;

    /**
     * 更新输入框的值
     */
    const updateInput = (value) => {
        const ref = vm.$refs[inputRefName];
        if (ref && ref.$el) {
            const input = ref.$el.querySelector('input');
            if (input && input.value !== value) {
                input.value = value;
                // 触发input事件以确保Vue更新
                input.dispatchEvent(new Event('input', { bubbles: true }));
            }
        }
    };

    /**
     * 显示错误提示（不再使用防抖，改为立即显示）
     */
    const showError = (message) => {
        // 清除之前的防抖定时器
        if (debounceTimer) {
            clearTimeout(debounceTimer);
            debounceTimer = null;
        }
        // 立即显示错误
        if (onError) {
            onError(message);
        }
    };

    /**
     * 清理防抖定时器
     */
    const clearDebounceTimer = () => {
        if (debounceTimer) {
            clearTimeout(debounceTimer);
            debounceTimer = null;
        }
    };

    /**
     * 计算属性：显示值
     */
    const displayValue = {
        get() {
            return formData[fieldName] ? String(formData[fieldName]) : '';
        },
        set(value) {
            // 清除错误提示
            if (onClearError) {
                onClearError();
            }

            // 移除所有非数字字符（包括小数点、负号等）
            let cleanValue = String(value || '').replace(/[^0-9]/g, '');

            if (!cleanValue) {
                formData[fieldName] = null;
                vm.$nextTick(() => {
                    updateInput('');
                });
                if (onChange) onChange(null);
                return;
            }

            const intValue = parseInt(cleanValue, 10);
            if (isNaN(intValue) || intValue < min) {
                formData[fieldName] = null;
                vm.$nextTick(() => {
                    updateInput('');
                });
                if (onChange) onChange(null);
                return;
            }

            // 不再在这里检查是否超过点餐时长，让 vee-validate 的验证规则来处理
            // 这样可以确保输入框的值不会被重置，验证错误会正确显示
            formData[fieldName] = intValue;
            if (onChange) onChange(intValue);
        }
    };

    /**
     * keypress 事件处理：阻止非数字字符输入，限制最大长度
     */
    const handleKeypress = (event) => {
        // 只允许数字0-9
        const char = String.fromCharCode(event.which);
        if (!/[0-9]/.test(char)) {
            event.preventDefault();
            return false;
        }

        // 获取输入框和当前值
        const input = event.target;
        const currentValue = input.value || '';
        const selectionStart = input.selectionStart || 0;
        const selectionEnd = input.selectionEnd || 0;
        const selectedText = currentValue.substring(selectionStart, selectionEnd);

        // 如果有选中文本（覆盖输入），允许输入
        if (selectedText.length > 0) {
            return true;
        }

        // 如果没有选中文本，且当前值已达到最大长度，阻止输入
        if (currentValue.replace(/[^0-9]/g, '').length >= maxLength) {
            event.preventDefault();
            return false;
        }
    };

    /**
     * blur 事件处理：最终验证
     */
    const handleBlur = () => {
        // 获取当前输入框的值
        const ref = vm.$refs[inputRefName];
        if (ref && ref.$el) {
            const input = ref.$el.querySelector('input');
            const currentValue = input ? input.value : '';
            const cleanValue = String(currentValue || '').replace(/[^0-9]/g, '');

            if (cleanValue) {
                const intValue = parseInt(cleanValue, 10);
                // 如果值小于最小值，清空输入框
                if (intValue < min) {
                    formData[fieldName] = null;
                    vm.$nextTick(() => {
                        updateInput('');
                    });
                }
                // 不再在这里检查是否超过点餐时长，让 vee-validate 的验证规则来处理
            }
        }
    };

    return {
        displayValue,
        handleKeypress,
        handleBlur,
        updateInput,
        clearDebounceTimer,
        inputRefName
    };
}
