<template>
    <div class="custom-dropdown border" @click.stop>
        <div class="dropdown-label" @mousedown.prevent="toggleDropdown">
            <span v-if="!$slots.button" class="text-left text-ellipsis d-inline-block">{{ displayValue }}</span>
            <div v-if="$slots.button">
                <slot name="button" :value="value"></slot>
            </div>
            <feather-icon icon="ChevronDownIcon" size="20" class="color999" />
        </div>
        <vue-perfect-scrollbar v-show="visible" class="dropdown-list border" :settings="{ maxScrollbarLength: 150 }">
            <div class="dropdown-item" v-for="(item, index) in options" :key="index" @mousedown.prevent="handleItemClick(item)">
                <slot name="item" :item="item">
                    {{ getItemLabel(item) }}
                </slot>
            </div>
        </vue-perfect-scrollbar>
    </div>
</template>

<script>
export default {
    name: 'CustomDropdown',
    props: {
        value: {
            type: [Object, String, Number],
            default: null
        },
        options: {
            type: Array,
            default: () => []
        },
        // 用于自定义显示值的函数
        getLabel: {
            type: Function,
            default: null
        }
    },
    data() {
        return {
            visible: false
        };
    },
    computed: {
        displayValue() {
            if (this.value === null || this.value === undefined) {
                return '';
            }
            if (this.getLabel) {
                return this.getLabel(this.value);
            }
            if (typeof this.value === 'object' && this.value.label) {
                return this.value.label;
            }
            return String(this.value);
        }
    },
    methods: {
        toggleDropdown(event) {
            // 阻止默认行为和事件冒泡，防止清除文本选择
            event.preventDefault();
            event.stopPropagation();
            // 在打开下拉框之前，先触发 beforeOpen 事件，让父组件保存选区
            if (!this.visible) {
                this.$emit('beforeOpen');
            }
            this.visible = !this.visible;
            // 下拉框显示状态改变时，触发 visibleChange 事件
            this.$emit('visibleChange', this.visible);
        },
        handleItemClick(item) {
            this.$emit('input', item);
            this.$emit('change', item);
            this.visible = false;
            // 下拉框隐藏状态改变时，触发 visibleChange 事件
            this.$emit('visibleChange', false);
        },
        getItemLabel(item) {
            if (this.getLabel) {
                return this.getLabel(item);
            }
            if (typeof item === 'object' && item.label) {
                return item.label;
            }
            return String(item);
        },
        handleClickOutside(event) {
            // 如果点击的是下拉框内部，不关闭下拉框
            if (this.$el.contains(event.target)) {
                return;
            }
            // 如果下拉框是打开的，关闭它
            if (this.visible) {
                this.visible = false;
                this.$emit('visibleChange', false);
            }
        }
    },
    mounted() {
        // 使用 mousedown 事件而不是 click 事件，避免与编辑器的 blur 事件冲突
        // 延迟添加监听器，确保在事件冒泡之后执行
        this.$nextTick(() => {
            document.addEventListener('mousedown', this.handleClickOutside);
        });
    },
    beforeDestroy() {
        document.removeEventListener('mousedown', this.handleClickOutside);
    }
};
</script>

<style scoped lang="scss">
.custom-dropdown {
    position: relative;
    border-radius: 8px;
    .dropdown-label {
        width: 100%;
        height: 40px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding-left: 12px;
        padding-right: 10px;
        box-sizing: border-box;
        cursor: pointer;
        &.icon-only {
            padding: 8px 12px;
            justify-content: center;
            width: auto;
            min-width: 36px;
        }
    }
    .dropdown-list {
        width: 100%;
        max-height: 300px;
        position: absolute;
        top: 44px;
        left: 0;
        background-color: #ffffff;
        border-radius: 8px;
        z-index: 1000;
        .dropdown-item {
            height: 40px;
            display: flex;
            align-items: center;
            padding-left: 20px;
            padding-right: 16px;
            cursor: pointer;
        }
        .dropdown-item:hover {
            background-color: rgba(147, 138, 248, 0.47);
        }
    }
}
</style>
