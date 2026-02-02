/**
 * 整数输入框 Hook
 * 用于处理整数输入框的验证、限制和格式化
 *
 * @param {Object} options 配置选项
 * @param {Object} options.formData - 表单数据对象
 * @param {String} options.fieldName - 字段名称（如 'orderingDuration'）
 * @param {Object} options.options - 输入框配置
 * @param {Number} options.options.min - 最小值（默认：1）
 * @param {Number} options.options.max - 最大值（默认：999）
 * @param {Number} options.options.maxLength - 最大输入长度（默认：3）
 * @param {Function} options.options.onChange - 值改变时的回调函数
 * @param {Function} options.options.onInvalid - 值无效时的回调函数
 * @param {Object} options.vm - Vue 实例（用于访问 $refs, $nextTick, $message, $t）
 * @returns {Object} 返回计算属性、方法和事件处理函数
 */
export default function useIntegerInput({ formData, fieldName, options = {}, vm }) {
    const { min = 1, max = 999, maxLength = 3, onChange = null, onInvalid = null } = options;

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
     * 计算属性：显示值
     */
    const displayValue = {
        get() {
            return formData[fieldName] ? String(formData[fieldName]) : '';
        },
        set(value) {
            // 移除所有非数字字符（包括小数点、负号等）
            let cleanValue = String(value || '').replace(/[^0-9]/g, '');

            if (!cleanValue) {
                formData[fieldName] = null;
                if (onChange) onChange(null);
                return;
            }

            const intValue = parseInt(cleanValue, 10);
            let finalValue = null;

            if (isNaN(intValue) || intValue < min) {
                // 值小于最小值，保留输入值，不更新 formData，只显示提示（如果有回调）
                if (onInvalid) {
                    onInvalid(intValue);
                }
                return; // 不清空输入框，保留用户输入的值
            } else if (intValue > max) {
                finalValue = max;
            } else {
                finalValue = intValue;
            }

            formData[fieldName] = finalValue;

            // 如果值被限制为最大值，强制更新输入框显示
            if (intValue > max) {
                vm.$nextTick(() => {
                    updateInput(String(max));
                });
            }

            // 调用回调函数
            if (onChange) {
                onChange(finalValue);
            }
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
                // 如果值小于最小值，保留输入值，不更新 formData，显示错误提示
                if (!isNaN(intValue) && intValue < min) {
                    // 不清空输入框，保留用户输入的值
                    if (onInvalid) {
                        onInvalid(intValue);
                    }
                    return;
                }
                // 如果值超过最大值，限制为最大值
                if (intValue > max) {
                    formData[fieldName] = max;
                    vm.$nextTick(() => {
                        updateInput(String(max));
                    });
                }
            }
        }
    };

    return {
        displayValue,
        handleKeypress,
        handleBlur,
        updateInput,
        inputRefName
    };
}
