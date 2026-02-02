<template>
    <div class="card-select-container">
        <div v-for="option in options" :key="option.value" class="card-select-item" :class="{ active: value === option.value }" @click="handleSelect(option.value)">
            <div class="card-select-content">
                <div class="card-select-title">{{ option.label }}</div>
                <div v-if="option.desc" class="card-select-desc">{{ option.desc }}</div>
            </div>
        </div>
    </div>
</template>

<script>
export default {
    name: 'CardSelect',
    model: {
        prop: 'value',
        event: 'input'
    },
    props: {
        value: {
            type: [String, Number],
            default: null
        },
        options: {
            type: Array,
            required: true,
            default: () => []
        }
    },
    methods: {
        handleSelect(value) {
            this.$emit('input', value);
            this.$emit('change', value);
        }
    }
};
</script>

<style lang="scss" scoped>
.card-select-container {
    display: flex;
    flex-direction: row;
    gap: 16px;
}

.card-select-item {
    flex: 1;
    border: 1px solid #e6e6e6;
    border-radius: 4px;
    padding: 16px;
    cursor: pointer;
    background: #fff;
    transition: all 0.3s ease;
    text-align: center;
    position: relative;
    min-height: 60px;
    display: flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;

    &:hover:not(.active) {
        border-color: #d9d9d9;
    }

    &.active {
        border: 1px solid #695aff !important;
        background: #f5f4ff !important;
    }
}

// 使用深度选择器确保样式优先级
::v-deep .card-select-item.active {
    border: 1px solid #695aff !important;
    background: #f5f4ff !important;
}

.card-select-content {
    .card-select-title {
        font-size: 14px;
        font-weight: 500;
        color: #333;
        margin-bottom: 8px;
    }

    .card-select-desc {
        font-size: 12px;
        color: #999;
        line-height: 1.5;
        text-align: left;
        margin-top: 8px;
    }
}
</style>
