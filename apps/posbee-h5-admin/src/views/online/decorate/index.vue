<template>
    <section class="decorate-page">
        <div class="editor-header">
            <div class="store-info">
                <feather-icon icon="MapPinIcon" size="16" />
                <div class="store-text">
                    <div class="store-name">{{ storeName }}</div>
                    <div class="store-address">{{ storeAddress }}</div>
                </div>
            </div>

            <div class="header-center">
                <v-select
                    v-model="currentPage"
                    :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                    label="label"
                    :options="pageOptions"
                    :reduce="(option) => option.value"
                    :clearable="false"
                    class="page-select"
                />
                <b-button size="sm" :variant="previewDevice === 'web' ? 'outline-primary' : 'outline-secondary'" @click="previewDevice = 'web'">
                    <feather-icon icon="MonitorIcon" size="14" class="mr-4" />
                    网页端
                </b-button>
                <b-button size="sm" :variant="previewDevice === 'mobile' ? 'outline-primary' : 'outline-secondary'" @click="previewDevice = 'mobile'">
                    <feather-icon icon="SmartphoneIcon" size="14" class="mr-4" />
                    手机端
                </b-button>
                <b-button size="sm" variant="outline-info">
                    <feather-icon icon="EyeIcon" size="14" class="mr-4" />
                    整体风格
                </b-button>
            </div>

            <div class="header-actions">
                <b-button size="sm" variant="outline-primary" @click="goBack">关闭</b-button>
                <b-button size="sm" variant="outline-primary">保存至草稿</b-button>
                <b-button size="sm" variant="primary">发布</b-button>
            </div>
        </div>

        <div class="editor-body">
            <aside class="left-panel">
                <div class="left-tabs">
                    <div class="left-tab" :class="{ active: leftTab === 'components' }" @click="leftTab = 'components'">添加组件</div>
                    <div class="left-tab" :class="{ active: leftTab === 'page' }" @click="leftTab = 'page'">页面设置</div>
                </div>

                <DecorateComponentTree v-if="leftTab === 'components'" :sections="componentSections" @add="addComponent" @dragstart="onComponentDragStart" />

                <div v-else class="page-setting">
                    <div class="setting-title">页面设置</div>
                    <div class="setting-item">
                        <label>页面名称</label>
                        <b-form-input v-model="pageConfig.pageName" />
                    </div>
                    <div class="setting-item">
                        <label>背景色</label>
                        <b-form-input v-model="pageConfig.backgroundColor" />
                    </div>
                </div>
            </aside>

            <main class="canvas-panel" @dragover.prevent="onCanvasDragOver" @dragleave="onCanvasDragLeave" @drop="onCanvasDrop">
                <div class="phone-canvas-wrap">
                    <div class="size-tip top">iPhone 8尺寸</div>
                    <div ref="phoneCanvas" class="phone-canvas">
                        <div v-if="dragPreview.active" class="drop-indicator" :style="{ top: `${dragPreview.top}px` }"></div>
                        <draggable v-model="componentList" handle=".drag-handle" animation="180">
                            <DecorateCanvasComponent
                                v-for="(componentItem, index) in componentList"
                                :key="componentItem.id"
                                :component-item="componentItem"
                                :index="index"
                                :selected="selectedComponentId === componentItem.id"
                                @select="selectComponent"
                                @move="moveComponent(index, $event)"
                                @remove="removeComponent(index)"
                            />
                        </draggable>
                    </div>
                    <div class="size-tip bottom">iPhone X尺寸</div>
                </div>
            </main>

            <DecorateConfigPanel
                :selected-title="selectedComponentTitle"
                :selected-component="selectedComponent"
                :config-tab="configTab"
                :page-config="pageConfig"
                :language-options="languageOptions"
                @change-tab="configTab = $event"
                @update-page-languages="pageConfig.languages = $event"
            />
        </div>
    </section>
</template>

<script>
import draggable from 'vuedraggable';
import { mapState } from 'vuex';
import DecorateComponentTree from './components/DecorateComponentTree.vue';
import DecorateCanvasComponent from './components/DecorateCanvasComponent.vue';
import DecorateConfigPanel from './components/DecorateConfigPanel.vue';
import { COMPONENT_LIBRARY, COMPONENT_TYPES, createDecorateComponent, getComponentLabel } from './constants';

export default {
    name: 'OnlineWebsiteDecorate',
    components: {
        draggable,
        DecorateComponentTree,
        DecorateCanvasComponent,
        DecorateConfigPanel
    },
    data() {
        return {
            // 左侧面板 tab：components=添加组件，page=页面设置
            leftTab: 'components',
            // 右侧配置 tab：content=内容配置，style=样式配置
            configTab: 'content',
            currentPage: 'home',
            previewDevice: 'web',
            // 当前选中的组件 id（用于右侧配置联动）
            selectedComponentId: 1,
            // 组件 id 自增种子，保证新增组件 id 唯一
            componentIdSeed: 4,
            pageOptions: [
                { value: 'home', label: '首页' },
                { value: 'order', label: '点餐页' },
                { value: 'center', label: '个人中心' }
            ],
            languageOptions: [
                { value: 'en', text: 'English' },
                { value: 'zh-hans', text: '简体中文' }
            ],
            pageConfig: {
                pageName: '首页',
                backgroundColor: '#ffffff',
                languages: ['en', 'zh-hans']
            },
            // 左侧组件树配置，来源于统一常量
            componentSections: COMPONENT_LIBRARY,
            // 装修 JSON 主数据源：[{ id, type, contentConfig, styleConfig }]
            componentList: [],
            // 拖拽放置预览线状态（实时展示落点）
            dragPreview: {
                active: false,
                index: 0,
                top: 0
            }
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        storeName() {
            return this.merchantDetail?.merchantName || '';
        },
        storeAddress() {
            return this.merchantDetail?.address || '';
        },
        selectedComponent() {
            // 当前画布选中的组件
            return this.componentList.find((item) => item.id === this.selectedComponentId) || null;
        },
        selectedComponentTitle() {
            if (!this.selectedComponent) {
                return '页面导航';
            }
            return getComponentLabel(this.selectedComponent.type);
        }
    },
    created() {
        // 初始化默认画布：导航 + 轮播 + 推荐菜
        this.componentList = [createDecorateComponent(COMPONENT_TYPES.NAV, 1), createDecorateComponent(COMPONENT_TYPES.BANNER, 2), createDecorateComponent(COMPONENT_TYPES.RECOMMEND, 3)];
    },
    methods: {
        goBack() {
            this.$router.push('/online/website');
        },
        addComponent(type, insertIndex) {
            // 根据 type 构造标准 component，并插入到画布指定位置
            const componentItem = createDecorateComponent(type, this.componentIdSeed++);
            if (typeof insertIndex === 'number' && insertIndex >= 0 && insertIndex <= this.componentList.length) {
                this.componentList.splice(insertIndex, 0, componentItem);
            } else {
                this.componentList.push(componentItem);
            }
            this.selectedComponentId = componentItem.id;
            this.configTab = 'content';
        },
        onComponentDragStart(event, type) {
            // 拖拽时把组件类型写入 dataTransfer，供画布 drop 时读取
            event.dataTransfer.setData('componentType', type);
        },
        onCanvasDragOver(event) {
            const type = event.dataTransfer.getData('componentType');
            // 仅对“左侧组件树拖入”展示落点预览
            if (!type) {
                this.clearDragPreview();
                return;
            }

            const preview = this.getInsertPreviewByPointer(event.clientY);
            this.dragPreview.active = true;
            this.dragPreview.index = preview.index;
            this.dragPreview.top = preview.top;
        },
        onCanvasDragLeave(event) {
            // 离开画布区域后，清理预览线
            const canvasEl = this.$refs.phoneCanvas;
            if (canvasEl && !canvasEl.contains(event.relatedTarget)) {
                this.clearDragPreview();
            }
        },
        onCanvasDrop(event) {
            // 画布接收拖拽组件：按落点临界点决定插入到上方还是下方
            const type = event.dataTransfer.getData('componentType');
            if (!type) {
                this.clearDragPreview();
                return;
            }
            const insertIndex = this.dragPreview.active ? this.dragPreview.index : this.getInsertIndexByPointer(event.clientY);
            this.addComponent(type, insertIndex);
            this.clearDragPreview();
        },
        // 清除拖拽预览线
        clearDragPreview() {
            this.dragPreview.active = false;
            this.dragPreview.index = 0;
            this.dragPreview.top = 0;
        },
        // 根据鼠标位置获取插入位置的索引
        getInsertIndexByPointer(clientY) {
            return this.getInsertPreviewByPointer(clientY).index;
        },
        // 根据鼠标位置获取插入位置的预览信息
        getInsertPreviewByPointer(clientY) {
            const canvasEl = this.$refs.phoneCanvas;
            if (!canvasEl) {
                return {
                    index: this.componentList.length,
                    top: 0
                };
            }

            const canvasRect = canvasEl.getBoundingClientRect();
            const componentNodes = canvasEl.querySelectorAll('.component-wrapper');
            if (!componentNodes.length) {
                return {
                    index: 0,
                    top: 0
                };
            }

            for (let index = 0; index < componentNodes.length; index++) {
                const rect = componentNodes[index].getBoundingClientRect();
                const middleY = rect.top + rect.height / 2;
                // 鼠标在组件上半区：插到该组件前；下半区：继续向后比较
                if (clientY < middleY) {
                    return {
                        index,
                        top: rect.top - canvasRect.top
                    };
                }
            }

            // 超过最后一个组件的中线，插到末尾
            const lastRect = componentNodes[componentNodes.length - 1].getBoundingClientRect();
            return {
                index: componentNodes.length,
                top: lastRect.bottom - canvasRect.top
            };
        },
        selectComponent(id) {
            this.selectedComponentId = id;
        },
        moveComponent(index, step) {
            // step: -1 上移，1 下移
            const targetIndex = index + step;
            if (targetIndex < 0 || targetIndex >= this.componentList.length) {
                return;
            }
            const current = this.componentList[index];
            this.$set(this.componentList, index, this.componentList[targetIndex]);
            this.$set(this.componentList, targetIndex, current);
        },
        removeComponent(index) {
            // 删除组件后，自动回退到相邻组件，避免右侧面板失焦
            const removed = this.componentList[index];
            this.componentList.splice(index, 1);
            if (!this.componentList.length) {
                this.selectedComponentId = null;
                return;
            }
            if (removed?.id === this.selectedComponentId) {
                this.selectedComponentId = this.componentList[Math.max(index - 1, 0)].id;
            }
        }
    }
};
</script>

<style lang="scss" scoped>
.decorate-page {
    background: #f5f5f5;
    height: calc(100vh - 70px);
    overflow: hidden;

    .editor-header {
        height: 68px;
        background: #fff;
        border: 1px solid #efefef;
        padding: 0 16px;
        display: flex;
        align-items: center;
        justify-content: space-between;

        .store-info {
            display: flex;
            align-items: center;
            gap: 8px;
            min-width: 230px;

            .store-text {
                line-height: 1.2;

                .store-name {
                    font-size: 18px;
                    font-weight: 700;
                    color: #333;
                }

                .store-address {
                    font-size: 12px;
                    color: #666;
                }
            }
        }

        .header-center {
            display: flex;
            align-items: center;
            gap: 12px;

            .page-select {
                width: 180px;
            }
        }

        .header-actions {
            display: flex;
            gap: 10px;
        }
    }

    .editor-body {
        margin-top: 12px;
        display: grid;
        grid-template-columns: 260px 1fr 340px;
        gap: 12px;
        height: calc(100% - 80px);
        overflow: hidden;

        .left-panel {
            background: #fff;
            border: 1px solid #efefef;

            .left-tabs {
                display: flex;
                border-bottom: 1px solid #efefef;

                .left-tab {
                    flex: 1;
                    text-align: center;
                    padding: 12px 8px;
                    font-size: 14px;
                    cursor: pointer;

                    &.active {
                        color: #695aff;
                        font-weight: 700;
                        border-bottom: 2px solid #695aff;
                    }
                }
            }

            .page-setting {
                padding: 12px;

                .setting-title {
                    font-size: 16px;
                    font-weight: 700;
                    margin-bottom: 12px;
                }

                .setting-item {
                    margin-bottom: 14px;

                    label {
                        display: block;
                        margin-bottom: 6px;
                        font-size: 14px;
                        color: #333;
                    }
                }
            }
        }

        .canvas-panel {
            background: #fff;
            border: 1px solid #efefef;
            height: 100%;
            padding: 18px;
            overflow-y: auto;

            .phone-canvas-wrap {
                position: relative;
                width: 390px;
                margin: 24px auto 96px;

                .size-tip {
                    position: absolute;
                    left: -90px;
                    color: #999;
                    font-size: 14px;

                    &.top {
                        top: 48%;
                    }

                    &.bottom {
                        bottom: 8%;
                    }
                }

                .phone-canvas {
                    width: 390px;
                    min-height: 690px;
                    background: #f8f8f8;
                    padding: 0;
                    position: relative;

                    .drop-indicator {
                        position: absolute;
                        left: 0;
                        right: 0;
                        height: 0;
                        border-top: 2px solid #2f6fff;
                        z-index: 10;
                        pointer-events: none;

                        &::before {
                            content: '';
                            position: absolute;
                            left: -2px;
                            top: -4px;
                            width: 8px;
                            height: 8px;
                            border-radius: 50%;
                            background: #2f6fff;
                        }
                    }
                }
            }
        }
    }
}
</style>

<style lang="scss">
@import '@core/scss/vue/libs/vue-select.scss';
</style>
