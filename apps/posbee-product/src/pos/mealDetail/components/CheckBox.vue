<template>
    <a href="javascript:void(0);" class="check-container" :class="{ disabled: disabled }" :style="styles" role="button" @click.stop="onClick">
        <div class="check-label">
            <slot>
                {{ label }}
            </slot>
        </div>
        <div class="check-box" v-if="isShowBox">
            <img v-show="check" class="check-image" src="@/assets/images/common/icon_check.svg" alt="check icon" />
        </div>
    </a>
</template>

<script>
export default {
    name: 'CheckBox',
    props: {
        value: {
            type: Boolean,
            default: false
        },
        label: {
            type: String,
            defualt: ''
        },
        disabled: {
            type: Boolean,
            default: false
        },
        isShowBox: {
            type: Boolean,
            default: true
        }
    },
    data() {
        return {
            check: false
        };
    },
    computed: {
        styles() {
            const borderColor = this.check ? '#7469F4' : '#CDCDCD';
            const backgroundColor = this.check ? '#7469F4' : '#FFFFFF';
            const color = this.check ? '#7469F4' : '#333333';
            return {
                '--borderColor': borderColor,
                '--backgroundColor': backgroundColor,
                '--color': color
            };
        }
    },
    watch: {
        value: {
            handler(newVal) {
                this.check = newVal;
            },
            immediate: true
        }
    },
    methods: {
        onClick() {
            if (this.disabled) {
                this.$emit('disabledClick');
                return;
            }
            this.check = !this.check;
            this.$emit('input', this.check);
            this.$emit('change', this.check);
        }
    }
};
</script>

<style lang="scss" scoped>
.check-container {
    @include flex-start;
}

.check-box {
    @include flex;
    margin-right: 2.5px;
    width: 20px;
    height: 20px;
    border: 1.5px solid var(--borderColor);
    background: var(--backgroundColor);
    box-sizing: border-box;
    border-radius: 5px;
    .check-image {
        width: 16px;
        height: 16px;
    }
}

.check-label {
    flex: 1;
    line-height: 20px;
    color: var(--color);
}

.disabled {
    cursor: not-allowed;
}
</style>
