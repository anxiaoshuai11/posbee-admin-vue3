<template>
    <aside class="right-panel">
        <div class="right-title">{{ selectedTitle }}</div>
        <div class="right-tabs">
            <div class="right-tab" :class="{ active: configTab === 'content' }" @click="$emit('change-tab', 'content')">内容配置</div>
            <div class="right-tab" :class="{ active: configTab === 'style' }" @click="$emit('change-tab', 'style')">样式配置</div>
        </div>

        <div class="config-content">
            <template v-if="!selectedComponent">
                <div class="setting-item">
                    <label>支持语言切换</label>
                    <b-form-select :value="pageConfig.languages" :options="languageOptions" multiple @input="$emit('update-page-languages', $event)" />
                </div>
            </template>

            <template v-else-if="configTab === 'content'">
                <DecorateEditor :type="selectedComponent.type" :component-item="selectedComponent" />
            </template>

            <template v-else>
                <div class="setting-item">
                    <label>圆角</label>
                    <div class="d-flex align-items-center">
                        <b-form-input v-model.number="selectedComponent.styleConfig.radius" type="range" min="0" max="24" class="range-input" />
                        <b-form-input v-model.number="selectedComponent.styleConfig.radius" type="number" min="0" max="24" class="num-input" />
                    </div>
                </div>
                <div class="setting-item">
                    <label>上边距</label>
                    <div class="d-flex align-items-center">
                        <b-form-input v-model.number="selectedComponent.styleConfig.pt" type="range" min="0" max="24" class="range-input" />
                        <b-form-input v-model.number="selectedComponent.styleConfig.pt" type="number" min="0" max="24" class="num-input" />
                    </div>
                </div>
                <div class="setting-item">
                    <label>下边距</label>
                    <div class="d-flex align-items-center">
                        <b-form-input v-model.number="selectedComponent.styleConfig.pb" type="range" min="0" max="24" class="range-input" />
                        <b-form-input v-model.number="selectedComponent.styleConfig.pb" type="number" min="0" max="24" class="num-input" />
                    </div>
                </div>
                <div class="setting-item">
                    <label>左边距</label>
                    <div class="d-flex align-items-center">
                        <b-form-input v-model.number="selectedComponent.styleConfig.pl" type="range" min="0" max="24" class="range-input" />
                        <b-form-input v-model.number="selectedComponent.styleConfig.pl" type="number" min="0" max="24" class="num-input" />
                    </div>
                </div>
                <div class="setting-item">
                    <label>右边距</label>
                    <div class="d-flex align-items-center">
                        <b-form-input v-model.number="selectedComponent.styleConfig.pr" type="range" min="0" max="24" class="range-input" />
                        <b-form-input v-model.number="selectedComponent.styleConfig.pr" type="number" min="0" max="24" class="num-input" />
                    </div>
                </div>
            </template>
        </div>
    </aside>
</template>

<script>
import { BFormSelect } from 'bootstrap-vue';
import DecorateEditor from './editors/index.vue';

export default {
    /**
     * 右侧配置面板
     * 1. 根据 configTab 在“内容配置/样式配置”间切换
     * 2. 有选中组件时：渲染对应编辑器并编辑 selectedComponent
     * 3. 无选中组件时：展示页面级配置（语言等）
     */
    name: 'DecorateConfigPanel',
    components: {
        BFormSelect,
        DecorateEditor
    },
    props: {
        // 右侧标题（通常为当前选中组件标题）
        selectedTitle: {
            type: String,
            default: '页面导航'
        },
        // 当前选中的 component
        selectedComponent: {
            type: Object,
            default: null
        },
        // 当前配置 tab：content/style（由父层控制）
        configTab: {
            type: String,
            default: 'content'
        },
        // 页面级配置（无选中组件时展示）
        pageConfig: {
            type: Object,
            default: () => ({})
        },
        // 语言下拉可选项
        languageOptions: {
            type: Array,
            default: () => []
        }
    }
};
</script>

<style lang="scss" scoped>
.right-panel {
    background: #fff;
    border: 1px solid #efefef;
    padding-bottom: 12px;
}

.right-title {
    font-size: 28px;
    font-weight: 700;
    color: #333;
    padding: 16px 14px 8px;
}

.right-tabs {
    display: flex;
    border-bottom: 1px solid #efefef;
}

.right-tab {
    flex: 1;
    text-align: center;
    padding: 12px 8px;
    font-size: 14px;
    cursor: pointer;
}

.right-tab.active {
    color: #695aff;
    font-weight: 700;
    border-bottom: 2px solid #695aff;
}

.config-content {
    padding: 12px 14px;
}

.setting-item {
    margin-bottom: 14px;
}

.setting-item label {
    display: block;
    margin-bottom: 6px;
    font-size: 14px;
    color: #333;
}

.range-input {
    flex: 1;
}

.num-input {
    width: 62px;
    margin-left: 10px;
}
</style>
