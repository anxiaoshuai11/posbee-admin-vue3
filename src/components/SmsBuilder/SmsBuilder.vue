<template>
    <div class="sms-builder">
        <b-row class="editor-panel">
            <b-col lg="6" md="12" class="p-0">
                <quill-editor ref="quillEditor" v-model="content" :options="editorOption" class="editor-quill" @text-change="handleTextChange"></quill-editor>
            </b-col>
            <b-col lg="6" md="12" class="p-0">
                <div class="editor-previewWrp p-20">
                    <div class="color999">{{ $t('SMSpreview') }}</div>
                    <div class="mt-20 color333 editor-preview-box">
                        <div class="mt-20 color333">
                            <div>{{ previewText }}</div>
                            <div v-if="previewRemark && previewText">{{ previewRemark }}</div>
                        </div>
                    </div>
                </div>
            </b-col>
        </b-row>
        <div class="mt-16 d-flex align-items-center flex-wrap">
            <span class="mr-20 font-weight-bolder color333 mb-12">{{ $t('insertVariable') }}</span>
            <div class="d-flex flex-wrap mt-8">
                <div class="tag mr-10 mb-12" v-for="(item, index) in variables" :key="index" @click="insertVariable(item)">
                    <span class="font-weight-bolder">{{ item.label }}</span>
                </div>
            </div>
        </div>
    </div>
</template>
<script>
import { quillEditor } from 'vue-quill-editor';
import Quill from 'quill';
import 'quill/dist/quill.snow.css';

const InlineBlot = Quill.import('blots/inline');

let VariableBlot;
try {
    VariableBlot = Quill.import('formats/variable');
} catch (error) {
    VariableBlot = class VariableBlot extends InlineBlot {
        static create(value) {
            const node = super.create();
            const label = typeof value === 'string' ? value : value.label || '';
            node.setAttribute('data-label', label);
            node.setAttribute('contenteditable', 'false');
            node.classList.add('editor-variable');
            node.innerHTML = `<span class="editor-variable__text">${label}</span><span data-delete="true" class="iconClose"></span>`;
            return node;
        }

        static value(node) {
            return {
                label: node.getAttribute('data-label') || node.innerText || ''
            };
        }

        static formats(node) {
            return node.getAttribute('data-label') || '';
        }

        format(name, value) {
            if (name === this.statics.blotName && value) {
                this.domNode.setAttribute('data-label', value);
                const textSpan = this.domNode.querySelector('.editor-variable__text');
                if (textSpan) {
                    textSpan.textContent = value;
                }
            } else {
                super.format(name, value);
            }
        }
    };
    VariableBlot.blotName = 'variable';
    VariableBlot.tagName = 'span';
    VariableBlot.className = 'editor-variable';
    Quill.register({ 'formats/variable': VariableBlot }, true);
}
export default {
    name: 'SmsBuilder',
    components: { quillEditor },
    props: {
        previewRemark: {
            type: String,
            default: ''
        }
    },
    data() {
        return {
            content: '',
            variables: [
                {
                    label: '姓名'
                },
                {
                    label: '订单号'
                },
                {
                    label: '时间'
                }
            ],
            charCount: 0,
            maxCharacters: 500,
            previewText: '',
            savedRange: null,
            editorOption: {
                theme: 'snow',
                placeholder: '请输入短信内容',
                formats: ['variable'],
                modules: {
                    toolbar: false // 我们自定义了外部 toolbar
                }
            }
        };
    },
    mounted() {
        this.$nextTick(() => {
            const editor = this.$refs.quillEditor && this.$refs.quillEditor.quill;
            if (editor) {
                editor.on('selection-change', (range) => {
                    if (range) {
                        this.savedRange = range;
                    }
                });
                editor.root.addEventListener('click', this.handleVariableDelete, true);
            }
            this.updatePreview();
        });
    },
    beforeDestroy() {
        const editor = this.$refs.quillEditor && this.$refs.quillEditor.quill;
        if (editor) {
            editor.root.removeEventListener('click', this.handleVariableDelete, true);
        }
    },
    watch: {
        content() {
            this.$nextTick(() => {
                this.updatePreview();
            });
        }
    },
    methods: {
        handleTextChange() {
            this.updatePreview();
        },
        insertVariable(variable) {
            const editor = this.$refs.quillEditor && this.$refs.quillEditor.quill;
            if (!editor || !variable || !variable.label) return;
            editor.focus();

            let selection = editor.getSelection();
            if (!selection || selection.length === 0) {
                if (this.savedRange) {
                    selection = this.savedRange;
                    editor.setSelection(selection.index, selection.length);
                }
            }

            if (!selection) {
                selection = { index: editor.getLength(), length: 0 };
            }

            if (selection.length) {
                editor.deleteText(selection.index, selection.length);
            }

            editor.insertEmbed(selection.index, 'variable', { label: variable.label }, 'user');
            editor.setSelection(selection.index + 1, 0);
            this.savedRange = editor.getSelection();
            this.updatePreview();
        },
        handleVariableDelete(event) {
            const editor = this.$refs.quillEditor && this.$refs.quillEditor.quill;
            if (!editor) return;
            const target = event.target;
            if (!target || target.dataset.delete !== 'true') return;
            event.preventDefault();
            const variableNode = target.closest('.editor-variable');
            if (!variableNode) return;
            const blot = Quill.find(variableNode);
            if (blot) {
                const index = blot.offset(editor.scroll);
                const length = blot.length();
                editor.deleteText(index, length, 'user');
                editor.setSelection(index, 0);
                this.savedRange = editor.getSelection();
            } else {
                variableNode.remove();
            }
            this.updatePreview();
        },
        updatePreview() {
            const editor = this.$refs.quillEditor && this.$refs.quillEditor.quill;
            let plainText = this.content;
            if (editor) {
                const delta = editor.getContents();
                plainText = delta.ops
                    .map((op) => {
                        if (typeof op.insert === 'string') {
                            if (op.attributes && op.attributes.variable) {
                                return op.attributes.variable;
                            }
                            return op.insert;
                        }
                        if (op.insert && op.insert.variable) {
                            return op.insert.variable.label || '';
                        }
                        return '';
                    })
                    .join('')
                    .replace(/\n$/, '');
            }
            this.previewText = plainText;
            this.charCount = plainText.length;
        }
    }
};
</script>

<style scoped lang="scss">
.sms-builder {
    .editor-panel {
        background-color: #fff;
        border: 1px solid #f0f0f0;
        border-radius: 8px;
    }

    .editor-quill {
        min-height: 220px;
    }

    ::v-deep .ql-container {
        border: none;
    }

    ::v-deep .ql-editor {
        border: none;
        min-height: 220px;
        font-size: 14px;
        line-height: 1.6;
    }

    ::v-deep .ql-editor.ql-blank::before {
        font-style: normal;
    }

    .editor-previewWrp {
        background-color: #f9fafb;
        min-height: 260px;
    }

    .editor-preview-box {
        white-space: pre-wrap;
        word-break: break-word;
    }
    .tag {
        padding: 0.21rem 0.5rem;
        background-color: #e3dcfd;
        border-radius: 0.28rem;
        cursor: pointer;
        span {
            font-size: 0.85rem;
            color: #695aff;
        }
    }
    ::v-deep .editor-variable {
        display: inline-flex;
        align-items: center;
        padding: 0.08rem 0.4rem;
        border-radius: 0.28rem;
        background-color: #e3dcfd;
        color: #695aff;
        margin: 0 0.1rem;
    }
    ::v-deep .editor-variable .iconClose {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 0.9rem;
        height: 0.9rem;
        margin-left: 0.2rem;
        border-radius: 50%;
        background-color: rgba(105, 90, 255, 0.15);
        cursor: pointer;
    }
    ::v-deep .editor-variable .iconClose::before {
        content: '×';
        font-size: 0.7rem;
        line-height: 1;
        color: #695aff;
    }
    ::v-deep .editor-variable__text {
        pointer-events: none;
    }
}
</style>
