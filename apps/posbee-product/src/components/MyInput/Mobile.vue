<template>
    <div class="mobile-input">
        <div class="content" :style="classStyle">
            <div :style="labelStyle" v-if="$slots.label">
                <slot name="label"></slot>
            </div>
            <div
                class="input-wrp"
                :class="{ error: hasErrors, showBorders: showBorder }"
                :key="inputKey"
                :style="containerStyle"
            >
                <!-- 展示用字符串；纯数字通过 script 中 emit 给父级 -->
                <input
                    v-model="inputValue"
                    :key="inputKey"
                    ref="newInput"
                    class="input"
                    :maxlength="formatMaxlength"
                    :placeholder="placeholder"
                      :style="inputStyle"
                    style="
                        padding: 0 !important;
                        border: none !important;
                        outline: none !important;
                        -webkit-appearance: none !important;
                        -moz-appearance: none !important;
                        appearance: none !important;
                    "
                    @input="inputHandler"
                    @focus="hasErrors = false"
                    @blur="handleBlur"
                    @compositionstart="isComposing = true"
                    @compositionend="onCompositionEnd"
                />
                <div :style="prefixStyle" v-if="$slots.prefix">
                    <slot name="prefix"></slot>
                </div>
            </div>
        </div>
        <div :style="warningStyle" v-if="hasErrors">
            <slot name="error"></slot>
        </div>
    </div>
</template>
<script>
/**
 * 北美手机号输入：展示为 +1 (XXX) XXX-XXXX，对外 v-model 仅传纯数字（最多 maxlength 位）。
 *
 * 实现上同时用了 v-model(inputValue) 与在 inputHandler 里直接改 input.value 做格式化，
 * 若不同步回 inputValue，下一轮 Vue 渲染会用「未格式化」覆盖 DOM，或与 VeeField 双绑时形成回环。
 * 因此用 lastEmittedDigits 区分「自己刚 emit 出去的」与「父级真实改写」，并在 $nextTick 末尾把
 * inputValue 对齐为当前 DOM 显示值。
 */
export default {
    name: "mobile-input",
    emits: ["update:modelValue", "input"],
    data() {
        return {
            inputValue: "",
            selectionStart: -1,
            selectionEnd: -1,
            oldValue: "",
            type: null,
            hasErrors: false,
            inputKey: "inputKey",
            isComposing: false,
            /** 上次向父组件 emit 的纯数字，用于忽略「自己 emit → 父 v-model 回灌」导致的重复处理 */
            lastEmittedDigits: "",
        };
    },
    watch: {
        /** 父级 modelValue（纯数字）变化：清空、或仅在非「刚自己发出」时重算展示 */
        modelValue: {
            handler(newVal) {
                const digits = String(newVal ?? "").replace(/\D/g, "");
                if (digits === this.lastEmittedDigits) return;
                if (!digits) {
                    this.lastEmittedDigits = "";
                    this.inputValue = "";
                    this.oldValue = "";
                    this.$nextTick(() => {
                        if (this.$refs.newInput) {
                            this.$refs.newInput.value = "";
                        }
                    });
                    return;
                }
                this.inputValue = digits;
                this.$nextTick(() => {
                    this.inputHandler(null, true);
                });
            },
            immediate: true,
        },
        /** 输入框展示值变化 → 抽出纯数字上报；与 lastEmittedDigits 相同则跳过，避免 $nextTick 同步 inputValue 时二次 emit */
        inputValue: {
            handler(newVal) {
                const digits = newVal.replace(/^\+1\s*/, "").replace(/\D/g, "");
                if (digits === this.lastEmittedDigits) return;
                this.lastEmittedDigits = digits;
                this.$emit("update:modelValue", digits);
                this.$emit("input", digits);
            },
        },
    },
    props: {
        maxlength: {
            type: Number,
            default: 10,
        },
        classStyle: {
            type: Object,
            default: () => {
            },
        },
        placeholder: {
            type: String,
            default: "",
        },
        labelStyle: {
            type: Object,
            default: () => {
            },
        },
        prefixStyle: {
            type: Object,
            default: () => {
            },
        },
        modelValue: {
            type: String,
            default: "",
        },
        warningStyle: {
            type: Object,
            default: () => {
            },
        },
        containerStyle: {
            type: Object,
            default: () => {
            },
        },
        showBorder: {
            type: Boolean,
            default: false,
        },
        inputStyle: {
            type: Object,
            default: () => {
            },
        },
    },
    computed: {
        formatMaxlength() {
            return this.maxlength + 7;
        },
    },
    methods: {
        formatInput(newValue) {
            let formatValue = "";
            if (newValue > 0) {
                let formattedNumber = "";
                if (newValue.length <= 3) {
                    formattedNumber = `(${newValue}`;
                } else if (newValue.length <= 6) {
                    formattedNumber = `(${newValue.slice(0, 3)}) ${newValue.slice(3)}`;
                } else {
                    formattedNumber = `(${newValue.slice(0, 3)}) ${newValue.slice(
                        3,
                        6
                    )}-${newValue.slice(6, 10)}`;
                }

                // 如果当前值不包含前缀，添加前缀
                if (!newValue.startsWith("+1")) {
                    formatValue = `+1 ${formattedNumber}`;
                } else {
                    // 如果已经有前缀，只更新数字部分
                    const prefix = "+1 ";
                    formatValue = prefix + formattedNumber;
                }
            } else {
                formatValue = "";
            }
            return formatValue;
        },
        onCompositionEnd(e) {
            this.isComposing = false;
            this.inputHandler(e);
        },
        /**
         * @param e 原生 input 事件；为 null 时表示由 modelValue 驱动（first 为 true）
         * @param first 为 true 时用 modelValue 中的数字重跑格式化（父级赋值或 watch 触发）
         */
        inputHandler(e, first) {
            if (this.isComposing) return;
            let newValue = first
                ? String(this.modelValue ?? "").replace(/\D/g, "")
                : this.inputValue.replace(/^\+1\s*/, "").replace(/\D/g, "");

            if (!newValue.length) {
                this.$refs.newInput.value = "";
                this.inputValue = "";
                this.oldValue = "";
                this.lastEmittedDigits = "";
                this.$emit("update:modelValue", "");
                this.$emit("input", "");
                return;
            }

            const oldValueFormat = this.oldValue
                .replace(/^\+1\s*/, "")
                .replace(/\D/g, "");
            this.type =
                oldValueFormat == newValue
                    ? "char"
                    : oldValueFormat &&
                    newValue &&
                    oldValueFormat.length - newValue.length == 1
                        ? "delete"
                        : "add";
            this.oldValue = this.inputValue;
            this.selectionStart = this.$refs.newInput.selectionStart;
            this.selectionEnd = this.$refs.newInput.selectionEnd;
            // 此处直接改 DOM 展示格式化结果；末尾必须把 inputValue 与 DOM 对齐，否则 v-model 重绘会冲掉格式
            this.$nextTick(() => {
                if (this.type == "delete") {
                    let formatValue = this.formatInput(newValue);
                    this.$refs.newInput.value = formatValue;
                    this.$refs.newInput.setSelectionRange(
                        this.selectionStart,
                        this.selectionEnd
                    );
                } else if (this.type == "add") {
                    let formatValue = this.formatInput(newValue);
                    this.$refs.newInput.value = formatValue;
                    const index = {
                        1: 5,
                        4: 10,
                        7: 15,
                    };
                    const newValueForIndex = {
                        1: 1,
                        2: 6,
                        3: 7,
                        4: 8,
                        5: 11,
                        6: 12,
                        7: 13,
                        8: 15,
                        9: 16,
                        10: 17,
                    };
                    const selection = () => {
                        if (newValueForIndex[newValue.length] == this.selectionStart) {
                            return [1, 4, 7].includes(newValue.length)
                                ? index[newValue.length]
                                : this.selectionStart;
                        } else {
                            return this.selectionStart;
                        }
                    };
                    this.$refs.newInput.setSelectionRange(selection(), selection());
                } else {
                    const func = {
                        7: () => {
                            const value = this.formatInput(
                                newValue.slice(0, 2) + newValue.slice(3)
                            );
                            this.$refs.newInput.value = value;
                            this.$refs.newInput.setSelectionRange(7, 7);
                        },
                        8: () => {
                            const value = this.formatInput(
                                newValue.slice(0, 2) + newValue.slice(3)
                            );
                            this.$refs.newInput.value = value;
                            this.$refs.newInput.setSelectionRange(7, 7);
                        },
                        12: () => {
                            const value = this.formatInput(
                                newValue.slice(0, 5) + newValue.slice(6)
                            );
                            this.$refs.newInput.value = value;
                            this.$refs.newInput.setSelectionRange(12, 12);
                        },
                    };
                    if ([7, 8, 12].includes(this.selectionStart)) {
                        func[this.selectionStart]();
                    } else {
                        let formatValue = this.formatInput(newValue);
                        this.$refs.newInput.value = formatValue;
                    }
                }
                // 与 DOM 对齐，保证 v-model 绑定的 inputValue 与真实显示一致，避免闪烁及与表单库双绑冲突
                this.inputValue = this.$refs.newInput.value;
            });
        },
        handleBlur() {
            const phoneNumber = this.inputValue
                .replace(/^\+1\s*/, "")
                .replace(/\D/g, "");
            this.hasErrors = phoneNumber.length == 0;
        },
    },
};
</script>
<style scoped lang="scss">
.mobile-input {
    text-align: left;
    width: 100%;

    .content {
        width: 100%;
        display: flex;
        align-items: center;
        justify-content: start;

        .input-wrp {
            width: 100%;
            height: 100%;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 20px;
            box-sizing: border-box;

            &.error {
                border-color: red;
            }

            .input {
                width: 100%;
                height: 80%;
                font-size: 24px;
                &:focus {
                    outline: none;
                    border: none;
                    background: transparent;
                }
            }
        }
    }
}

.error-message {
    color: red;
    font-size: 12px;
}

input::placeholder {
    color: #c8c9cc;
}

.showBorders {
    border: 1px solid #dadbde;
    padding: 20px;
}

</style>
