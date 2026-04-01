<template>
    <div class="renderer-shell">
        <component :is="currentRenderer" :component-item="componentItem" />
    </div>
</template>

<script>
import { COMPONENT_TYPES } from '../../constants';
import NavRenderer from './NavRenderer.vue';
import BannerRenderer from './BannerRenderer.vue';
import RecommendRenderer from './RecommendRenderer.vue';
import TextRenderer from './TextRenderer.vue';
import ImageRenderer from './ImageRenderer.vue';

export default {
    name: 'DecorateRenderer',
    components: {
        NavRenderer,
        BannerRenderer,
        RecommendRenderer,
        TextRenderer,
        ImageRenderer
    },
    props: {
        // 组件类型，用于动态分发具体渲染组件
        type: {
            type: String,
            required: true
        },
        // 标准 component 数据
        componentItem: {
            type: Object,
            required: true
        }
    },
    computed: {
        currentRenderer() {
            // 展示组件映射：根据 type 分发对应 renderer
            const rendererMap = {
                [COMPONENT_TYPES.NAV]: 'NavRenderer',
                [COMPONENT_TYPES.BANNER]: 'BannerRenderer',
                [COMPONENT_TYPES.RECOMMEND]: 'RecommendRenderer',
                [COMPONENT_TYPES.IMAGE]: 'ImageRenderer'
            };

            return rendererMap[this.type] || 'TextRenderer';
        }
    }
};
</script>

<style lang="scss" scoped>
.renderer-shell {
    width: 100%;
    box-sizing: border-box;
}
</style>
