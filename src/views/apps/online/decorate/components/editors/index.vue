<template>
    <component :is="currentEditor" :component-item="componentItem" />
</template>

<script>
import { COMPONENT_TYPES } from '../../constants';
import NavEditor from './NavEditor.vue';
import BannerEditor from './BannerEditor.vue';
import RecommendEditor from './RecommendEditor.vue';
import TextEditor from './TextEditor.vue';
import ImageEditor from './ImageEditor.vue';

export default {
    name: 'DecorateEditor',
    components: {
        NavEditor,
        BannerEditor,
        RecommendEditor,
        TextEditor,
        ImageEditor
    },
    props: {
        // 组件类型，用于动态分发具体编辑组件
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
        currentEditor() {
            // 编辑组件映射：根据 type 分发内容配置面板
            const editorMap = {
                [COMPONENT_TYPES.NAV]: 'NavEditor',
                [COMPONENT_TYPES.BANNER]: 'BannerEditor',
                [COMPONENT_TYPES.RECOMMEND]: 'RecommendEditor',
                [COMPONENT_TYPES.IMAGE]: 'ImageEditor'
            };

            return editorMap[this.type] || 'TextEditor';
        }
    }
};
</script>
