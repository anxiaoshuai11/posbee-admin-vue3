<template>
    <div class="component-tree">
        <div v-for="section in sections" :key="section.key" class="tree-section">
            <div class="section-title">{{ section.title }}</div>
            <div class="tree-grid">
                <div v-for="item in section.items" :key="item.type" class="tree-item" draggable="true" @click="$emit('add', item.type)" @dragstart="$emit('dragstart', $event, item.type)">
                    <feather-icon :icon="item.icon" size="16" class="mb-4" />
                    <span>{{ item.label }}</span>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
export default {
    /**
     * 左侧组件树面板
     * 1. 仅负责渲染组件分组与组件项
     * 2. 点击组件时抛出 add(type)
     * 3. 拖拽组件时抛出 dragstart(event, type)
     */
    name: 'DecorateComponentTree',
    props: {
        // 左侧组件树分组数据（来自 constants.js）
        sections: {
            type: Array,
            default: () => []
        }
    }
};
</script>

<style lang="scss" scoped>
.component-tree {
    padding: 12px;
}

.tree-section + .tree-section {
    margin-top: 16px;
}

.section-title {
    font-size: 16px;
    font-weight: 700;
    color: #333;
    margin-bottom: 10px;
}

.tree-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 10px;
}

.tree-item {
    height: 66px;
    border: 1px solid #eee;
    border-radius: 6px;
    font-size: 12px;
    color: #444;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    cursor: move;
    user-select: none;
}

.tree-item:hover {
    border-color: #695aff;
    color: #695aff;
}
</style>
