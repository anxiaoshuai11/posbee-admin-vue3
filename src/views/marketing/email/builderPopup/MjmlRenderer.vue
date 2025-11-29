<template>
    <div class="mj-node d-inline-block w-full" ref="mjNode" :data-type="node.type" :style="nodeStyle" v-if="node && !node.isDelete">
        <!-- 根据 type 渲染不同类型 -->
        <div v-if="node.type === 'mj-section'" class="mj-section" :style="attributesStyle">
            <draggable v-model="node.children" group="mjml" handle=".drag-handle" @end="onDragEnd">
                <template v-for="(child, index) in node.children">
                    <MjmlRenderer
                        :key="index"
                        :node.sync="node.children[index]"
                        :selectedNode="selectedNode"
                        :disabledEdit="disabledEdit"
                        @select="onChildSelect"
                        @update="updateChildren(index, $event)"
                    />
                </template>
            </draggable>
        </div>

        <div v-else-if="node.type === 'mj-column'" class="mj-column" :class="{ selected: isSelected }" :style="attributesStyle" @click.capture="onSelect">
            <draggable v-model="node.children" group="mjml" handle=".drag-handle" @end="onDragEnd">
                <template v-for="(child, index) in node.children">
                    <MjmlRenderer
                        :key="index"
                        :node.sync="node.children[index]"
                        :selectedNode="selectedNode"
                        :disabledEdit="disabledEdit"
                        @select="onChildSelect"
                        @update="updateChildren(index, $event)"
                    />
                </template>
            </draggable>
        </div>
        <div v-else-if="node.type === 'mj-button'" class="mj-button" :style="attributesStyle" contenteditable>
            {{ node.content }}
        </div>
        <div v-else-if="node.type === 'mj-image'" class="mj-image position-relative d-flex justify-content-center align-items-center" :style="imageAttributesStyle">
            <img v-if="node.attributes && node.attributes.src" :src="node.attributes.src" alt="image" />
            <div v-else class="add-image d-flex align-items-center justify-content-center" @click="$bus.$emit('imageSettingsImageUpload')">
                <feather-icon icon="PlusIcon" size="30" style="color: #d9d9d9" />
            </div>
            <!-- 删除按钮 -->
            <div v-if="node.attributes && node.attributes.src && !disabledEdit" class="image-delete-btn">
                <feather-icon icon="TrashIcon" size="24" style="color: #fff" @click="deleteFun" />
            </div>
        </div>
        <div v-else-if="node.type === 'mj-text' && node.textType === 'image'" class="mj-text-wrapper" v-html="node.content" :style="attributesStyle"></div>
        <div v-else-if="node.type === 'mj-text' && node.textType !== 'image'" class="mj-text-wrapper" :style="attributesStyle">
            <FloatingToolbarText
                :visible="showToolbar"
                :position="toolbarPosition"
                :otherInputFocus.sync="otherInputFocus"
                @selectedText="onSelectedText"
                @action="toolActionChange"
            ></FloatingToolbarText>
            <quill-editor ref="quillEditor" v-model="quillContent" :options="quillOptions" :disabled="disabledEdit" @ready="onQuillReady" @change="onQuillChange" />
        </div>
        <!-- <div v-else-if="node.type === 'mj-divider'" class="mj-divider" :style="dividerStyle"></div>-->
        <!-- 拖拽句柄 -->
        <!-- <div class="drag-handle" v-if="isSelected">
            <feather-icon class="colorFFFFFF" icon="MoveIcon" size="20" />
        </div>-->
        <!-- <FloatingToolbarBase v-if="setBaseFloatingToolbar(node)" :visible="showBaseToolbar" @delete="deleteFun"></FloatingToolbarBase>-->
    </div>
</template>

<script>
import draggable from 'vuedraggable';
import FloatingToolbarText from './FloatingToolbarText.vue';
import FloatingToolbarBase from './FloatingToolbarBase.vue';
import { nodeLastChild } from '@/utils/email';
import { quillEditor } from 'vue-quill-editor';
import Quill from 'quill';

// 注册自定义行高格式，使用内联样式
// Quill 默认没有 line-height 格式，我们需要创建一个自定义格式
const Parchment = Quill.import('parchment');
const LineHeightStyle = new Parchment.Attributor.Style('lineHeight', 'line-height', {
    scope: Parchment.Scope.BLOCK,
    whitelist: null // 允许任意值
});

// 注册内联样式的 line-height 格式
Quill.register(LineHeightStyle, true);

// 注册自定义字体大小格式，支持像素值
// Quill 默认的 size 格式使用 class，我们需要使用内联样式
// 先取消注册默认的 size 格式（如果已注册）
const SizeStyle = Quill.import('attributors/style/size');

// 配置 SizeStyle 支持任意值（包括像素值）
SizeStyle.whitelist = null; // 允许任意值

// 注册内联样式的 size 格式
Quill.register(SizeStyle, true);

// 注册自定义字体格式，使用内联样式
// Quill 默认的 font 格式使用 class，我们需要使用内联样式
const FontStyle = Quill.import('attributors/style/font');

// 配置 FontStyle 支持任意字体名称
FontStyle.whitelist = null; // 允许任意值

// 注册内联样式的 font 格式
Quill.register(FontStyle, true);

// 注册自定义对齐格式，使用内联样式
// Quill 默认的 align 格式使用 class，我们需要使用内联样式
const AlignStyle = Quill.import('attributors/style/align');

// 配置 AlignStyle 支持的对齐值
AlignStyle.whitelist = ['left', 'center', 'right', 'justify'];

// 注册内联样式的 align 格式
Quill.register(AlignStyle, true);

export default {
    name: 'MjmlRenderer',
    components: {
        draggable,
        FloatingToolbarText,
        FloatingToolbarBase,
        quillEditor
    },
    props: {
        node: {
            type: Object,
            required: true
        },
        selectedNode: {
            type: Object,
            default: () => ({})
        },
        //是否禁用编辑
        disabledEdit: {
            type: Boolean,
            default: false
        }
    },
    data() {
        return {
            // 保存当前选区
            savedRange: null,
            nodeList: {
                bold: 'strong',
                italic: 'em',
                underline: 'u'
            },
            otherInputFocus: false,
            // 保存的 Quill 选区范围
            savedQuillRange: null,
            // Quill 编辑器实例
            quillInstance: null,
            // Quill 内容
            quillContent: '',
            // Quill 配置选项
            quillOptions: {
                theme: 'snow',
                modules: {
                    toolbar: false // 隐藏默认工具栏，使用自定义 FloatingToolbarText
                },
                placeholder: '',
                readOnly: false
            },
            // 防止 onQuillChange 无限循环的标志
            isProcessingLineHeight: false,
            // 用于存储 blur 事件的定时器ID，以便在粘贴时取消
            blurTimer: null,
            // 标记刚刚按了回车键
            justPressedEnter: false,
            // 保存按回车键时的选区
            enterKeyRange: null,
            // 标记刚刚进行了粘贴操作
            justPasted: false,
            // 保存粘贴前的光标位置
            pasteBeforeRange: null,
            // 保存粘贴前的内容长度
            pasteBeforeLength: null
        };
    },
    computed: {
        showToolbar() {
            const lastChild = nodeLastChild(this.selectedNode);
            if (!lastChild) {
                return false;
            }
            return lastChild?.id === this.node?.id;
        },
        nodeStyle() {
            // 过滤掉所有以 padding 开头的属性，和背景色background
            if (this.node?.attributes) {
                return (
                    Object.entries(this.node.attributes)
                        .filter(([key]) => !key.startsWith('padding') && !key.startsWith('background') && !key.startsWith('alt') && !key.startsWith('src'))
                        .map(([key, value]) => `${key}: ${value}`)
                        .join('; ') + ';'
                );
            }
            return '';
        },
        attributesStyle() {
            if (this.node?.attributes) {
                return (
                    Object.entries(this.node.attributes)
                        .map(([key, value]) => `${key}: ${value}`)
                        .join('; ') + ';'
                );
            }
            return '';
        },
        imageAttributesStyle() {
            if (this.node?.attributes) {
                return (
                    Object.entries(this.node.attributes)
                        .filter(([key]) => !key.startsWith('alt') && !key.startsWith('src'))
                        .map(([key, value]) => `${key}: ${value}`)
                        .join('; ') + ';'
                );
            }
            return '';
        },
        //是否选中当前节点
        isSelected() {
            return JSON.stringify(this.selectedNode) === JSON.stringify(this.node);
        },
        showBaseToolbar() {
            return this.isSelected && nodeLastChild(this.node)?.type === 'mj-image';
        },
        // 工具栏位置 - 固定在编辑器顶部
        toolbarPosition() {
            return { top: -152, left: 0 };
        }
    },
    watch: {
        selectedNode(newVal) {
            //判断当前选中的mj-column的子节点是否是mj-text，并且取到mj-text的id，跟当前的node中的id比对
            //如果一致，则能标记出选中的是哪个mj-text
            if (this.node?.type === 'mj-text') {
                //id一致，说明选中的是当前mj-text，其他的savedRange都为null
                if (this.node.id !== nodeLastChild(newVal)?.id) {
                    this.savedRange = null;
                }
            }
        },
        'node.content'(newVal) {
            // 当 node.content 从外部更新时，同步到 quillContent
            if (newVal !== this.quillContent) {
                this.quillContent = newVal || '';
                // 延迟清除标志，并确保工具栏隐藏、移除焦点
                this.$nextTick(() => {
                    setTimeout(() => {
                        // 如果编辑器被聚焦了，移除焦点
                        if (this.quillInstance && document.activeElement === this.quillInstance.root) {
                            this.quillInstance.root.blur();
                        }
                    }, 100);
                });
            }
        },
        disabledEdit(newVal) {
            // 更新 Quill 编辑器的只读状态
            if (this.quillInstance) {
                this.quillInstance.enable(!newVal);
            }
        }
    },
    mounted() {
        //给mj-column的父元素添加calss类
        if (this.$refs.mjNode && this.node?.type === 'mj-column') {
            this.$refs.mjNode.parentElement.classList.add('d-flex', 'w-full');
        }
        // 初始化 Quill 内容
        if (this.node?.type === 'mj-text') {
            this.quillContent = this.node.content || '';
            // 延迟确保Quill完全初始化后移除边框和padding
            this.$nextTick(() => {
                setTimeout(() => {
                    this.removeEditorBorderAndPadding();
                }, 100);
            });
        }
        if (this.node?.type === 'mj-text' && this.node?.textType !== 'image') {
            this.$bus.$on('setAllTextStyleAction', this.setAllTextStyleAction);
        }
    },
    beforeDestroy() {
        // 清理定时器
        if (this.blurTimer) {
            clearTimeout(this.blurTimer);
            this.blurTimer = null;
        }
        if (this.node?.type === 'mj-text' && this.node?.textType !== 'image') {
            this.$bus.$off('setAllTextStyleAction', this.setAllTextStyleAction);
        }
        // Quill 编辑器会自动清理事件监听，无需手动处理
    },
    methods: {
        // 设置整个文本的样式
        setAllTextStyleAction(val) {
            //只有符合的textType才能被修改，比如：textType为title，只能修改title的字体，不能修改其他的字体
            if (!val.textType.includes(this.node?.textType)) {
                return;
            }
            if (!this.quillInstance) return;

            // 获取整个编辑器的内容长度
            const length = this.quillInstance.getLength();
            if (length <= 1) return; // 如果没有内容（只有换行符），直接返回

            // 直接格式化整个文本范围，不需要先选中
            // 从开始到倒数第二个字符（因为最后一个字符通常是换行符）
            const textLength = length - 1;

            if (val.type === 'font-family') {
                // val.value 是完整的 item 对象，包含 label 属性
                const fontFamily = val?.label || val.value;
                // 直接应用字体样式到整个文本，不改变选区
                this.quillInstance.formatText(0, textLength, 'font', fontFamily, 'api');
            } else if (val.type === 'color') {
                // 直接应用颜色样式到整个文本，不改变选区
                this.quillInstance.formatText(0, textLength, 'color', val.color, 'api');
            }

            // 延迟清除标志，确保所有事件处理完成
            this.$nextTick(() => {
                setTimeout(() => {
                    // 让编辑器失去焦点
                    if (this.quillInstance && document.activeElement === this.quillInstance.root) {
                        this.quillInstance.root.blur();
                    }
                }, 100);
            });
        },
        // 移除编辑器边框和padding的通用方法
        removeEditorBorderAndPadding() {
            if (this.quillInstance && this.quillInstance.root) {
                const editorElement = this.quillInstance.root; // .ql-editor
                const containerElement = editorElement?.parentElement; // .ql-container

                if (editorElement) {
                    editorElement.style.setProperty('padding', '0', 'important');
                    editorElement.style.setProperty('border', 'none', 'important');
                    editorElement.style.setProperty('outline', 'none', 'important');
                    editorElement.style.setProperty('box-sizing', 'border-box', 'important');
                    editorElement.style.setProperty('min-height', 'auto', 'important');
                    editorElement.style.setProperty('height', 'auto', 'important');
                    editorElement.style.setProperty('max-height', 'none', 'important');
                    editorElement.style.setProperty('overflow', 'visible', 'important');
                }

                if (containerElement) {
                    containerElement.style.setProperty('border', 'none', 'important');
                    containerElement.style.setProperty('outline', 'none', 'important');
                    containerElement.style.setProperty('height', 'auto', 'important');
                    containerElement.style.setProperty('overflow', 'visible', 'important');
                }
            }
        },
        // Quill 编辑器就绪回调
        onQuillReady(quill) {
            this.quillInstance = quill;

            // 移除边框和padding
            this.removeEditorBorderAndPadding();

            // 设置初始内容
            if (this.node?.content) {
                this.quillInstance.clipboard.dangerouslyPasteHTML(this.node.content);
                // 设置初始内容后，使用 Quill API 设置默认行高
                this.$nextTick(() => {
                    this.setDefaultLineHeightForBlocks();
                });
            }
            // 设置只读状态
            if (this.disabledEdit) {
                this.quillInstance.enable(false);
            }
            // 监听选择变化
            this.quillInstance.on('selection-change', (range) => {
                if (range) {
                    this.updateQuillSelection();
                } else {
                    this.savedRange = null;
                }
            });
            // 监听文本变化
            this.quillInstance.on('text-change', () => {
                this.onQuillChange();
            });
            // 监听编辑器聚焦事件
            this.quillInstance.root.addEventListener('focus', () => {});
            // 监听编辑器失焦事件
            this.quillInstance.root.addEventListener('blur', () => {
                // 清除之前的定时器
                if (this.blurTimer) {
                    clearTimeout(this.blurTimer);
                }
                // 延迟隐藏，以便点击工具栏按钮时不会立即隐藏
                this.blurTimer = setTimeout(() => {
                    this.blurTimer = null;
                }, 200);
            });
            // 监听 beforeinput 事件，在粘贴内容插入前保存光标位置
            this.quillInstance.root.addEventListener('beforeinput', (e) => {
                if (e.inputType === 'insertFromPaste' || e.inputType === 'insertFromDrop') {
                    // 保存粘贴前的光标位置和内容长度
                    const currentRange = this.quillInstance.getSelection(true);
                    if (currentRange) {
                        this.justPasted = true;
                        this.pasteBeforeRange = { ...currentRange };
                        this.pasteBeforeLength = this.quillInstance.getLength();
                    }
                }
            });

            // 监听粘贴事件，处理段落拆分并确保粘贴后工具栏保持显示并恢复光标位置
            this.quillInstance.root.addEventListener('paste', (e) => {
                // 清除 blur 事件设置的定时器，防止工具栏被隐藏
                if (this.blurTimer) {
                    clearTimeout(this.blurTimer);
                    this.blurTimer = null;
                }

                // 如果没有在 beforeinput 中保存，在这里保存
                if (!this.justPasted) {
                    const currentRange = this.quillInstance.getSelection(true);
                    if (currentRange) {
                        this.justPasted = true;
                        this.pasteBeforeRange = { ...currentRange };
                        this.pasteBeforeLength = this.quillInstance.getLength();
                    }
                }

                // 获取粘贴的文本内容
                const clipboardData = e.clipboardData || window.clipboardData;
                if (clipboardData) {
                    const pastedText = clipboardData.getData('text/plain');

                    // 如果粘贴的是纯文本，处理段落拆分
                    if (pastedText && !clipboardData.getData('text/html')) {
                        e.preventDefault();

                        // 处理文本：将多个连续换行（空行）转换为段落分隔
                        // 规则：两个或更多连续换行转换为段落分隔
                        const paragraphs = this.processPastedTextForParagraphs(pastedText);

                        // 获取当前选区
                        const currentRange = this.quillInstance.getSelection(true);
                        if (currentRange) {
                            // 删除选中的文本（如果有）
                            if (currentRange.length > 0) {
                                this.quillInstance.deleteText(currentRange.index, currentRange.length);
                            }

                            // 插入处理后的文本
                            this.insertTextWithParagraphs(currentRange.index, paragraphs);

                            // 计算插入后的光标位置
                            const textLength = this.calculateTextLength(paragraphs);
                            const newIndex = currentRange.index + textLength;

                            // 粘贴后，确保编辑器保持聚焦并显示工具栏，同时恢复光标位置
                            this.$nextTick(() => {
                                if (!this.disabledEdit) {
                                    // 确保编辑器保持聚焦
                                    if (document.activeElement !== this.quillInstance.root) {
                                        this.quillInstance.root.focus();
                                    }

                                    // 延迟恢复光标位置，确保 Quill 完成插入操作
                                    setTimeout(() => {
                                        this.quillInstance.setSelection(newIndex, 0);
                                        this.updateQuillSelection();

                                        // 延迟清除标记，确保 setDefaultLineHeightForBlocks 能正确处理
                                        setTimeout(() => {
                                            this.justPasted = false;
                                            this.pasteBeforeRange = null;
                                            this.pasteBeforeLength = null;
                                        }, 100);
                                    }, 50);
                                }
                            });

                            return;
                        }
                    }
                }

                // 如果不是纯文本或处理失败，使用默认粘贴行为
                // 粘贴后，确保编辑器保持聚焦并显示工具栏，同时恢复光标位置
                this.$nextTick(() => {
                    if (!this.disabledEdit) {
                        // 确保编辑器保持聚焦
                        if (document.activeElement !== this.quillInstance.root) {
                            this.quillInstance.root.focus();
                        }

                        // 延迟恢复光标位置，确保 Quill 完成粘贴操作
                        setTimeout(() => {
                            if (this.pasteBeforeRange && this.pasteBeforeLength !== null) {
                                // 计算粘贴的内容长度
                                const afterLength = this.quillInstance.getLength();
                                const pastedLength = afterLength - this.pasteBeforeLength;

                                // 计算粘贴内容末尾的位置
                                // 考虑如果粘贴前有选中文本，需要减去选中文本的长度
                                const selectedLength = this.pasteBeforeRange.length || 0;
                                const endIndex = this.pasteBeforeRange.index + pastedLength - selectedLength;

                                // 将光标移动到粘贴内容的末尾
                                this.quillInstance.setSelection(endIndex, 0);
                                this.updateQuillSelection();
                            }
                            // 延迟清除标记，确保 setDefaultLineHeightForBlocks 能正确处理
                            setTimeout(() => {
                                this.justPasted = false;
                                this.pasteBeforeRange = null;
                                this.pasteBeforeLength = null;
                            }, 100);
                        }, 50);
                    }
                });
            });
            // 监听键盘事件，处理回车键，确保光标正确跟随
            this.quillInstance.root.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    // 保存当前选区
                    const currentRange = this.quillInstance.getSelection(true);
                    if (currentRange) {
                        // 标记刚刚按了回车键，用于在 text-change 事件中正确处理光标位置
                        this.justPressedEnter = true;
                        this.enterKeyRange = { ...currentRange };

                        // 延迟执行，确保 Quill 完成插入新行的操作后再修正光标位置
                        this.$nextTick(() => {
                            setTimeout(() => {
                                // 获取当前光标位置
                                const newRange = this.quillInstance.getSelection(true);
                                if (newRange) {
                                    // 尝试获取光标所在行的开始位置
                                    try {
                                        const [lineStart] = this.quillInstance.getLine(newRange.index);
                                        // 如果光标不在行的开始位置，则移动到行的开始
                                        if (newRange.index !== lineStart) {
                                            this.quillInstance.setSelection(lineStart, 0);
                                        }
                                    } catch (e) {
                                        // 如果获取行失败，保持当前光标位置
                                        console.warn('获取行位置失败:', e);
                                    }
                                }
                                this.justPressedEnter = false;
                                this.enterKeyRange = null;
                            }, 30);
                        });
                    }
                }
            });
        },
        // Quill 内容变化回调
        onQuillChange() {
            if (!this.quillInstance || this.isProcessingLineHeight) return;

            // 延迟执行，确保 Quill 完成所有操作（如插入新行）后再设置行高
            this.$nextTick(() => {
                // 使用 Quill API 为没有行高的块级元素设置默认行高
                this.setDefaultLineHeightForBlocks();
            });

            // 更新 node.content
            const html = this.quillInstance.root.innerHTML;
            if (html !== this.node.content) {
                this.node.content = html;
                this.$emit('update:node', this.node);
            }
        },
        // 使用 Quill API 为块级元素设置默认行高
        setDefaultLineHeightForBlocks() {
            if (!this.quillInstance) return;

            // 设置标志，防止无限循环
            this.isProcessingLineHeight = true;

            // 保存当前选区
            const savedRange = this.quillInstance.getSelection(true);
            // 如果刚刚进行了粘贴，使用粘贴后的选区（Quill 会自动将光标移动到粘贴内容末尾）
            // 如果刚刚按了回车键，优先使用回车键时的选区
            let rangeToRestore = savedRange;
            if (this.justPasted && savedRange) {
                // 粘贴后，使用 Quill 自动设置的光标位置（粘贴内容末尾）
                rangeToRestore = savedRange;
            } else if (this.justPressedEnter && this.enterKeyRange) {
                rangeToRestore = this.enterKeyRange;
            }

            // 获取所有内容长度
            const length = this.quillInstance.getLength();

            // 遍历所有行
            let index = 0;
            while (index < length - 1) {
                try {
                    // 获取当前行的范围
                    const [lineStart, lineEnd] = this.quillInstance.getLine(index);

                    // 获取这一行的格式
                    const lineFormat = this.quillInstance.getFormat(lineStart);

                    // 如果这一行没有行高格式，则设置默认行高
                    if (!lineFormat.lineHeight) {
                        // 设置选区到这一行
                        this.quillInstance.setSelection(lineStart, lineEnd - lineStart);

                        // 使用 Quill API 设置行高
                        this.quillInstance.format('lineHeight', '1.5');
                    }

                    // 移动到下一行
                    index = lineEnd;
                } catch (e) {
                    // 如果出错，跳过这一行
                    index++;
                }
            }

            // 恢复选区 - 使用 setTimeout 确保在 Quill 完成所有 DOM 更新后再恢复
            if (rangeToRestore) {
                setTimeout(() => {
                    // 如果刚刚进行了粘贴，确保光标在粘贴内容的末尾
                    if (this.justPasted && this.pasteBeforeRange && this.pasteBeforeLength !== null) {
                        // 计算粘贴的内容长度
                        const currentLength = this.quillInstance.getLength();
                        const pastedLength = currentLength - this.pasteBeforeLength;
                        // 考虑如果粘贴前有选中文本，需要减去选中文本的长度
                        const selectedLength = this.pasteBeforeRange.length || 0;
                        const endIndex = this.pasteBeforeRange.index + pastedLength - selectedLength;
                        // 将光标移动到粘贴内容的末尾
                        this.quillInstance.setSelection(endIndex, 0);
                    } else if (this.justPressedEnter) {
                        // 如果刚刚按了回车键，确保光标在新行的开始位置
                        const currentRange = this.quillInstance.getSelection(true);
                        if (currentRange) {
                            try {
                                // 获取光标所在行的开始位置
                                const [lineStart] = this.quillInstance.getLine(currentRange.index);
                                // 确保光标在行的开始位置
                                this.quillInstance.setSelection(lineStart, 0);
                            } catch (e) {
                                // 如果获取行失败，使用当前选区
                                this.quillInstance.setSelection(currentRange);
                            }
                        }
                    } else {
                        // 再次获取当前选区，如果用户已经移动了光标，则使用新的位置
                        const currentRange = this.quillInstance.getSelection(true);
                        if (currentRange) {
                            // 如果当前选区存在，说明用户可能已经移动了光标，使用当前选区
                            this.quillInstance.setSelection(currentRange);
                        } else {
                            // 否则恢复保存的选区
                            this.quillInstance.setSelection(rangeToRestore);
                        }
                    }
                    this.isProcessingLineHeight = false;
                }, 0);
            } else {
                this.isProcessingLineHeight = false;
            }
        },
        // 更新 Quill 选择
        updateQuillSelection() {
            if (this.quillInstance) {
                const range = this.quillInstance.getSelection(true);
                if (range) {
                    // 保存 Quill 选区
                    this.savedQuillRange = range;
                    // 创建一个模拟的 Range 对象用于 FloatingToolbarText
                    const sel = window.getSelection();
                    if (sel.rangeCount > 0) {
                        this.savedRange = sel.getRangeAt(0).cloneRange();
                    }
                }
            }
        },
        // 将 DOM Range 转换为 Quill Range
        domRangeToQuillRange(domRange) {
            if (!this.quillInstance || !domRange) return null;

            try {
                const editorElement = this.quillInstance.root;
                const startContainer = domRange.startContainer;
                const endContainer = domRange.endContainer;

                // 检查范围是否在编辑器内
                if (!editorElement.contains(startContainer) || !editorElement.contains(endContainer)) {
                    return null;
                }

                // 计算相对于编辑器的偏移量
                const startOffset = this.getQuillOffset(editorElement, startContainer, domRange.startOffset);
                const endOffset = this.getQuillOffset(editorElement, endContainer, domRange.endOffset);

                if (startOffset !== null && endOffset !== null) {
                    return { index: startOffset, length: endOffset - startOffset };
                }
            } catch (e) {
                console.warn('转换 DOM Range 到 Quill Range 失败:', e);
            }

            return null;
        },
        // 获取 Quill 偏移量
        getQuillOffset(editorElement, node, offset) {
            let quillOffset = 0;
            const walker = document.createTreeWalker(editorElement, NodeFilter.SHOW_TEXT, null);

            let currentNode;
            while ((currentNode = walker.nextNode())) {
                if (currentNode === node) {
                    return quillOffset + offset;
                }
                quillOffset += currentNode.textContent.length;
            }

            return null;
        },
        //基础配置弹窗
        setBaseFloatingToolbar() {
            return this.node?.type === 'mj-column' && nodeLastChild(this.node)?.type === 'mj-image';
        },
        onDragEnd() {
            this.$emit('update', this.node);
        },
        updateChildren(index, child) {
            this.$set(this.node.children, index, child);
            this.$emit('update', this.node);
        },
        onSelect() {
            if (this.disabledEdit) {
                return;
            }
            this.$emit('select', this.node);
        },
        onChildSelect(child) {
            if (this.disabledEdit) {
                return;
            }
            this.$emit('select', child);
        },
        // 工具栏操作变更
        toolActionChange(val) {
            if (!this.quillInstance) return;

            // 先保存当前选区，防止点击按钮时丢失
            // 优先使用当前选区，如果没有则使用保存的选区
            let savedRange = this.quillInstance.getSelection(true);

            // 如果当前没有选区，尝试使用保存的选区
            if (!savedRange && this.savedQuillRange) {
                savedRange = this.savedQuillRange;
            }

            // 如果还是没有选区，尝试从 window.getSelection 恢复
            if (!savedRange) {
                const sel = window.getSelection();
                if (sel && sel.rangeCount > 0) {
                    const domRange = sel.getRangeAt(0);
                    try {
                        const bounds = this.quillInstance.getBounds(domRange);
                        if (bounds) {
                            savedRange = { index: bounds.index, length: bounds.length };
                        }
                    } catch (e) {
                        savedRange = this.domRangeToQuillRange(domRange);
                    }
                }
            }

            if (!savedRange) {
                // 如果没有选区，尝试恢复保存的选区
                this.selectedTextFun(() => {
                    this.applyToolAction(val);
                });
                return;
            }

            // 深拷贝保存选区范围，避免引用问题
            this.savedQuillRange = { index: savedRange.index, length: savedRange.length };

            // 立即应用操作，避免延迟导致选区丢失
            this.applyToolAction(val);
        },
        // 应用工具栏操作
        applyToolAction(val) {
            if (!this.quillInstance) return;

            if (['bold', 'italic', 'underline'].includes(val.type)) {
                this.setBoldItalicUnderlineQuill(val.type);
            } else if (val.type === 'align') {
                this.setTextAlignQuill(val.value);
            } else if (val.type === 'font-family') {
                // val.value 是完整的 item 对象，包含 label 属性
                const fontFamily = val.value?.label || val.value;
                this.setFontFamilyQuill(fontFamily);
            } else if (val.type === 'font-size') {
                this.setFontSizeQuill(val.value);
            } else if (val.type === 'color') {
                this.setTextColorQuill(val.value);
            } else if (val.type === 'add-link') {
                this.setTextLinkQuill(val.value);
            }

            // 操作完成后，延迟保存选区，确保选区不丢失
            this.$nextTick(() => {
                setTimeout(() => {
                    this.updateQuillSelection();
                }, 100);
            });
        },
        // 使用 Quill API 设置粗体/斜体/下划线
        setBoldItalicUnderlineQuill(type) {
            if (!this.quillInstance) return;

            // 优先使用保存的选区，如果没有则获取当前选区
            let range = this.savedQuillRange || this.quillInstance.getSelection(true);

            // 如果还是没有选区，尝试从 window.getSelection 恢复
            if (!range) {
                const sel = window.getSelection();
                if (sel && sel.rangeCount > 0) {
                    const domRange = sel.getRangeAt(0);
                    // 使用 Quill 的 getBounds 方法来获取选区
                    try {
                        const bounds = this.quillInstance.getBounds(domRange);
                        if (bounds) {
                            range = { index: bounds.index, length: bounds.length };
                        }
                    } catch (e) {
                        // 如果 getBounds 失败，尝试使用 domRangeToQuillRange
                        range = this.domRangeToQuillRange(domRange);
                    }
                }
            }

            if (!range) return;

            // 深拷贝选区，避免引用问题
            const savedRange = { index: range.index, length: range.length };

            const formatMap = {
                bold: 'bold',
                italic: 'italic',
                underline: 'underline'
            };

            const format = formatMap[type];
            if (format) {
                // 先恢复选区，确保选区存在
                this.quillInstance.setSelection(savedRange.index, savedRange.length);
                // 获取当前格式
                const currentFormat = this.quillInstance.getFormat(savedRange);
                const isActive = currentFormat[format];
                // 应用格式
                this.quillInstance.format(format, !isActive);

                // 立即同步恢复选区，避免快速点击时选区丢失
                // 使用 requestAnimationFrame 确保在 DOM 更新后恢复选区
                requestAnimationFrame(() => {
                    // 再次确认选区仍然有效
                    if (this.quillInstance) {
                        try {
                            // 验证选区索引是否有效
                            const editorLength = this.quillInstance.getLength();
                            const validIndex = Math.min(savedRange.index, editorLength - 1);
                            const validLength = Math.min(savedRange.length, editorLength - validIndex);
                            this.quillInstance.setSelection(validIndex, validLength);
                            // 更新保存的选区，供后续操作使用
                            this.savedQuillRange = { index: validIndex, length: validLength };
                        } catch (e) {
                            // 如果恢复失败，尝试获取当前选区
                            const currentRange = this.quillInstance.getSelection(true);
                            if (currentRange) {
                                this.savedQuillRange = currentRange;
                            }
                        }
                    }
                });
            }
        },
        // 使用 Quill API 设置文本对齐
        setTextAlignQuill(align) {
            if (!this.quillInstance) return;
            let range = this.savedQuillRange || this.quillInstance.getSelection(true);
            if (!range) return;

            this.quillInstance.setSelection(range);
            this.quillInstance.format('align', align);
            // 格式化后恢复选区
            this.$nextTick(() => {
                this.quillInstance.setSelection(range);
                this.savedQuillRange = null;
            });
        },
        // 使用 Quill API 设置字体
        setFontFamilyQuill(fontFamily) {
            if (!this.quillInstance) return;
            let range = this.savedQuillRange || this.quillInstance.getSelection(true);
            if (!range) return;

            this.quillInstance.setSelection(range);
            this.quillInstance.format('font', fontFamily);
            // 格式化后恢复选区
            this.$nextTick(() => {
                this.quillInstance.setSelection(range);
                this.savedQuillRange = null;
            });
        },
        // 使用 Quill API 设置字体大小
        setFontSizeQuill(fontSize) {
            if (!this.quillInstance) return;

            // 将数字转换为 "16px" 格式的字符串
            let fontSizeValue = `${fontSize}px`;

            // 优先使用保存的选区，如果没有则获取当前选区
            let range = this.savedQuillRange || this.quillInstance.getSelection(true);

            // 如果还是没有选区，尝试从 window.getSelection 恢复
            if (!range) {
                const sel = window.getSelection();
                if (sel && sel.rangeCount > 0) {
                    const domRange = sel.getRangeAt(0);
                    // 使用 Quill 的 getBounds 方法来获取选区
                    try {
                        const bounds = this.quillInstance.getBounds(domRange);
                        if (bounds) {
                            range = { index: bounds.index, length: bounds.length };
                        }
                    } catch (e) {
                        // 如果 getBounds 失败，尝试使用 domRangeToQuillRange
                        range = this.domRangeToQuillRange(domRange);
                    }
                }
            }

            if (!range) return;

            // 先恢复选区
            this.quillInstance.setSelection(range);

            // 使用 Quill 的 format API 设置字体大小（使用 style 属性）
            this.quillInstance.format('size', fontSizeValue);

            // 格式化后恢复选区
            this.$nextTick(() => {
                this.quillInstance.setSelection(range);
                this.savedQuillRange = null;
            });
        },
        // 使用 Quill API 设置文本颜色
        setTextColorQuill(color) {
            if (!this.quillInstance) return;
            let range = this.savedQuillRange || this.quillInstance.getSelection(true);
            if (!range) return;

            this.quillInstance.setSelection(range);
            this.quillInstance.format('color', color);
            // 格式化后恢复选区
            this.$nextTick(() => {
                this.quillInstance.setSelection(range);
                this.savedQuillRange = null;
            });
        },
        // 使用 Quill API 设置链接
        setTextLinkQuill(link) {
            if (!this.quillInstance) return;
            let range = this.savedQuillRange || this.quillInstance.getSelection(true);
            if (!range) return;

            this.quillInstance.setSelection(range);
            if (link) {
                this.quillInstance.format('link', link);
            } else {
                this.quillInstance.format('link', false);
            }
            // 格式化后恢复选区
            this.$nextTick(() => {
                this.quillInstance.setSelection(range);
                this.savedQuillRange = null;
            });
        },
        // 处理 selectedText 事件，保存当前选区
        onSelectedText() {
            if (!this.quillInstance) return;
            // 保存当前 Quill 选区
            const range = this.quillInstance.getSelection(true);
            if (range) {
                this.savedQuillRange = range;
            }
            // 同时保存 DOM 选区（用于兼容）
            const sel = window.getSelection();
            if (sel && sel.rangeCount > 0) {
                this.savedRange = sel.getRangeAt(0).cloneRange();
            }
        },
        //尝试恢复上一次保存的选区
        selectedTextFun(callback) {
            if (!this.quillInstance) {
                callback && callback(false, null);
                return;
            }

            // 优先使用保存的 DOM Range
            const sel = window.getSelection();
            if (this.savedRange && sel) {
                try {
                    sel.removeAllRanges();
                    sel.addRange(this.savedRange.cloneRange());
                    const range = sel.getRangeAt(0);
                    const editEl = this.quillInstance.root;
                    if (editEl.contains(range.startContainer) && editEl.contains(range.endContainer)) {
                        callback && callback(true, sel);
                        return;
                    }
                } catch (e) {
                    // 如果 savedRange 失效，继续尝试其他方式
                }
            }

            // 如果没有保存的 DOM Range，尝试从当前 DOM Selection 获取
            if (sel && sel.rangeCount > 0) {
                const range = sel.getRangeAt(0);
                const editEl = this.quillInstance.root;
                if (editEl.contains(range.startContainer) && editEl.contains(range.endContainer)) {
                    callback && callback(true, sel);
                    return;
                }
            }

            // 如果都没有，尝试从保存的 Quill Range 恢复
            if (this.savedQuillRange && this.savedQuillRange.index !== undefined) {
                try {
                    // 恢复 Quill 选区
                    this.quillInstance.setSelection(this.savedQuillRange.index, this.savedQuillRange.length || 0);
                    // 立即获取 DOM Selection（同步）
                    const domSelection = window.getSelection();
                    if (domSelection && domSelection.rangeCount > 0) {
                        const range = domSelection.getRangeAt(0);
                        const editEl = this.quillInstance.root;
                        if (editEl.contains(range.startContainer) && editEl.contains(range.endContainer)) {
                            callback && callback(true, domSelection);
                            return;
                        }
                    }
                } catch (e) {
                    console.warn('恢复 Quill 选区失败:', e);
                }
            }

            callback && callback(false, null);
        },
        deleteFun() {
            //调用imageSetting模块中的删除图片
            this.$bus.$emit('imageSettingsDeleteImage');
        },
        // 处理粘贴的文本，将多个空行转换为段落分隔
        processPastedTextForParagraphs(text) {
            if (!text) return [];

            // 将文本按两个或更多连续换行分割成段落
            // 使用正则表达式匹配两个或更多连续换行（包括 \r\n 和 \n）
            // \s* 匹配可能的空白字符（空格、制表符等）
            // (?:...) 非捕获组，匹配两个或更多连续换行
            const paragraphs = text.split(/(?:\r?\n\s*){2,}/);

            // 保留所有段落，包括可能为空的段落（但去除首尾空白）
            return paragraphs.map((p) => p.trimEnd());
        },
        // 插入文本并正确处理段落
        insertTextWithParagraphs(index, paragraphs) {
            if (!this.quillInstance || !paragraphs || paragraphs.length === 0) return;

            let currentIndex = index;

            paragraphs.forEach((paragraph, paragraphIndex) => {
                // 如果不是第一个段落，先插入两个换行来创建新段落
                if (paragraphIndex > 0) {
                    // 插入两个换行，Quill 会将第二个换行识别为新段落
                    this.quillInstance.insertText(currentIndex, '\n\n', 'user');
                    currentIndex += 2;
                }

                // 处理当前段落的内容
                // 将段落内的单个换行转换为 <br>
                const lines = paragraph.split(/\r?\n/);

                lines.forEach((line, lineIndex) => {
                    if (lineIndex > 0) {
                        // 插入单个换行符（Quill 会转换为 <br>）
                        this.quillInstance.insertText(currentIndex, '\n', 'user');
                        currentIndex++;
                    }

                    // 插入文本内容
                    if (line.length > 0) {
                        this.quillInstance.insertText(currentIndex, line, 'user');
                        currentIndex += line.length;
                    }
                });
            });
        },
        // 计算处理后的文本长度（用于光标定位）
        calculateTextLength(paragraphs) {
            if (!paragraphs || paragraphs.length === 0) return 0;

            let totalLength = 0;

            paragraphs.forEach((paragraph, paragraphIndex) => {
                // 如果不是第一个段落，添加两个换行
                if (paragraphIndex > 0) {
                    totalLength += 2;
                }

                // 计算段落内容的长度
                const lines = paragraph.split(/\r?\n/);
                lines.forEach((line, lineIndex) => {
                    if (lineIndex > 0) {
                        totalLength += 1; // 单个换行
                    }
                    totalLength += line.length;
                });
            });

            return totalLength;
        }
    }
};
</script>

<style scoped lang="scss">
@import '@core/scss/vue/libs/quill.scss';

.mj-node {
    position: relative;
}
/* 选中状态 */
.selected {
    outline: 2px dashed #2b4fb9;
    outline-offset: -2px;
}
.mj-node:focus {
    outline: none;
}
.mj-text:focus {
    outline: none;
}
.mj-text-wrapper {
    position: relative;
    :deep(.ql-container) {
        border: none !important;
        font-size: inherit;
        outline: none !important;
        height: auto !important;
        overflow: visible !important;
    }
    :deep(.ql-editor) {
        padding: 0 !important;
        border: none !important;
        outline: none !important;
        min-height: auto !important;
        height: auto !important;
        max-height: none !important;
        overflow: visible !important;
        box-sizing: border-box;
        line-height: 1.5;
    }
    :deep(.ql-toolbar) {
        display: none; // 隐藏默认工具栏
    }
    // 确保所有子元素也没有边框和padding
    :deep(.ql-editor *) {
        box-sizing: border-box;
    }
}
.mj-section {
    background: #f9f9f9;
}
.mj-column {
    width: 100%;
    vertical-align: top;
    text-align: center;
}
.mj-image img {
    width: 100%;
    height: 100%;
    display: block;
}
.mj-image {
    &:hover .image-delete-btn {
        opacity: 1;
        pointer-events: auto;
    }
}
.mj-button {
    display: inline-block;
    margin: 0 auto;
    border-radius: 6px;
    background-color: #111111;
    color: #ffffff;
    font-weight: normal;
}
.mj-button:focus {
    outline: none;
}
.drag-handle {
    width: 34px;
    height: 34px;
    position: absolute;
    top: 10px;
    left: -54px;
    cursor: move;
    font-size: 18px;
    color: #aaa;
    user-select: none;
    background-color: #2b4fb9;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
}
.add-image {
    width: 100px;
    height: 100px;
    border: 2px dashed #d9d9d9;
    border-radius: 14px;
}
.image-delete-btn {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    z-index: 10;
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.2s ease;
}
</style>
