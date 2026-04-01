<template>
    <div class="phone-input-container">
        <input type="tel" v-model="inputValue" @input="handleInput" :placeholder="placeholder" maxlength="17" class="phone-input" ref="input" />
    </div>
</template>

<script>
export default {
    name: 'PhoneInput',
    props: {
        placeholder: {
            type: String,
            default: ''
        },
        maxlength: {
            type: Number,
            default: 10
        },
        value: {
            type: String,
            default: ''
        }
    },
    watch: {
        value: {
            handler(newVal) {
                console.log('ces', newVal);
                if (newVal) {
                    this.inputValue = newVal;
                    this.handleInput(newVal, true);
                }
            },
            immediate: true
        }
    },
    data() {
        return {
            inputValue: '',
            rawValue: '',
            lastCursorPosition: 0
        };
    },
    methods: {
        handleInput(event, first) {
            const input = first ? event : event.target;
            const oldValue = this.inputValue;
            const oldCursorPosition = input.selectionStart;

            // 获取输入值并移除所有非数字字符
            // 移除+1和所有非数字字符
            let value = first ? input : input.value.replace(/^\+1\s*/, '').replace(/\D/g, '');
            if (value.length > this.maxlength) {
                value = value.slice(0, this.maxlength);
            }
            this.rawValue = value;

            // 保存原始光标位置前的数字数量
            const oldValueBeforeCursor = oldValue.slice(0, oldCursorPosition).replace(/\D/g, '').length;

            // 格式化显示值
            if (value.length > 0) {
                let formattedNumber = '';
                if (value.length <= 3) {
                    formattedNumber = `(${value}`;
                } else if (value.length <= 6) {
                    formattedNumber = `(${value.slice(0, 3)}) ${value.slice(3)}`;
                } else {
                    formattedNumber = `(${value.slice(0, 3)}) ${value.slice(3, 6)}-${value.slice(6, 10)}`;
                }

                // 如果当前值不包含前缀，添加前缀
                if (!oldValue.startsWith('+1')) {
                    this.inputValue = `+1 ${formattedNumber}`;
                } else {
                    // 如果已经有前缀，只更新数字部分
                    const prefix = '+1 ';
                    this.inputValue = prefix + formattedNumber;
                }
            } else {
                this.inputValue = '';
            }
            this.$emit('input', this.rawValue);
        }
        // handleBlur() {
        //     if (this.rawValue.length < 10) {
        //         this.inputValue = '';
        //         this.rawValue = '';
        //         this.$emit('input', '');
        //     }
        // }
    }
};
</script>

<style scoped>
.phone-input-container {
    width: 100%;
}

.phone-input {
    width: 100%;

    border-radius: 4px;
    font-size: 14px;
    line-height: 1.5;
    color: #606266;
    height: 2em;
    transition: border-color 0.2s;
}

.phone-input:focus {
    outline: none;
    border-color: #409eff;
}

.phone-input::placeholder {
    color: #c0c4cc;
}
</style>
