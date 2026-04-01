<template>
    <div class="component-wrapper" :class="{ active: selected }" :data-index="index" @click.stop="$emit('select', componentItem.id)">
        <div v-if="selected" class="component-type-tag">{{ componentTypeLabel }}</div>

        <div v-if="selected" class="drag-handle">
            <feather-icon icon="MoveIcon" size="14" />
        </div>

        <DecorateRenderer :type="componentItem.type" :component-item="componentItem" />

        <div v-if="selected" class="component-tools">
            <b-button size="sm" variant="outline-primary" @click.stop="$emit('move', -1)">上移</b-button>
            <b-button size="sm" variant="outline-primary" @click.stop="$emit('move', 1)">下移</b-button>
            <b-button size="sm" variant="outline-danger" @click.stop="$emit('remove')">删除</b-button>
        </div>
    </div>
</template>

<script>
import DecorateRenderer from './renderers/index.vue';
import { getComponentLabel } from '../constants';

export default {
    /**
     * 画布组件包裹层
     * 1. 接收单个 component 数据并渲染对应展示组件
     * 2. 负责选中态高亮与拖拽手柄展示
     * 3. 对外抛出上移/下移/删除事件，父层统一维护 componentList
     */
    name: 'DecorateCanvasComponent',
    components: {
        DecorateRenderer
    },
    props: {
        // 当前渲染的组件数据（标准结构：id/type/contentConfig/styleConfig）
        componentItem: {
            type: Object,
            required: true
        },
        // 当前组件在画布中的序号（用于拖拽插入定位辅助）
        index: {
            type: Number,
            default: -1
        },
        // 是否为当前选中状态（用于高亮与工具条显示）
        selected: {
            type: Boolean,
            default: false
        }
    },
    computed: {
        // 组件类型名（用于选中态展示）
        componentTypeLabel() {
            return getComponentLabel(this.componentItem.type);
        }
    }
};
</script>

<style lang="scss" scoped>
.component-wrapper {
    position: relative;
    margin-bottom: 0;
    cursor: pointer;
    user-select: none;
}

.component-wrapper {
    ::v-deep .renderer-shell {
        box-sizing: border-box;
        user-select: none;
        -webkit-user-select: none;
    }
}

/* 禁用中间预览区内部控件交互，避免进入“可编辑”状态 */
.component-wrapper {
    ::v-deep .renderer-shell a,
    ::v-deep .renderer-shell button,
    ::v-deep .renderer-shell input,
    ::v-deep .renderer-shell textarea,
    ::v-deep .renderer-shell select,
    ::v-deep .renderer-shell label {
        pointer-events: none;
    }
}

.component-wrapper.active {
    &::after {
        content: '';
        position: absolute;
        inset: 0;
        border: 2px solid #695aff;
        box-sizing: border-box;
        pointer-events: none;
        z-index: 1;
    }
}

.component-type-tag {
    position: absolute;
    top: -22px;
    left: 0;
    z-index: 3;
    height: 20px;
    line-height: 20px;
    padding: 0 10px;
    background: #2f6fff;
    color: #fff;
    font-size: 12px;
    border-radius: 2px 2px 0 0;
}

.drag-handle {
    position: absolute;
    top: 4px;
    right: 4px;
    z-index: 2;
    width: 20px;
    height: 20px;
    border-radius: 10px;
    background: rgba(105, 90, 255, 0.1);
    color: #695aff;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: move;
}

.component-tools {
    position: absolute;
    right: -84px;
    top: 0;
    z-index: 3;
    background: #fff;
    border: 1px solid #efefef;
    border-radius: 6px;
    padding: 4px;
    display: flex;
    flex-direction: column;
    gap: 6px;
}
</style>
