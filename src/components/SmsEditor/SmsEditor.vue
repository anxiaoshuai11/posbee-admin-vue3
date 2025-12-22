<template>
    <div>
        <b-row class="editor">
            <b-col lg="6" md="12">
                <div
                    ref="contentWrp"
                    class="editor--contentWrp"
                    v-html="editorHTML"
                    contentEditable
                    :placeholder="$t('placeholder.smsTemplate')"
                    @click="editorClickFun"
                    @keyup="getCursorPosition"
                    @blur="blurFun"
                ></div>
            </b-col>
            <b-col lg="6" md="12" class="p-0">
                <div class="editor--previewWrp py-12 px-20">
                    <!--短信预览-->
                    <div class="color999">{{ $t('SMSpreview') }}</div>
                    <div class="mt-20 color333">
                        <div>{{ previewText }}</div>
                        <div v-if="previewRemark && previewText">{{ previewRemark }}</div>
                    </div>
                </div>
            </b-col>
        </b-row>

        <div class="editor--variableWrp mt-20 d-flex align-items-center flex-wrap">
            <!--插入变量-->
            <span class="mr-20 font-weight-bolder color333 mb-12">{{ $t('insertVariable') }}</span>
            <div class="tag mr-10 mb-12" v-for="(item, index) in variableArr" :key="index" @mousedown.prevent="saveCursorBeforeInsert" @click="addVariableFun(item)">
                <span class="font-weight-bolder">{{ item.text }}</span>
            </div>
        </div>
    </div>
</template>

<script>
//https://blog.csdn.net/qq_43173415/article/details/113772693
//https://www.codenong.com/s1190000023633980/
export default {
    props: {
        //插入变量
        variable: {
            type: Array,
            default: () => []
        },
        previewRemark: {
            type: String,
            default: ''
        },
        //默认的短信文案 内容HTML
        defaultHTML: {
            type: String,
            default: ''
        }
    },
    data() {
        return {
            editorHTML: '',
            //预览文本
            previewText: '',
            //提交的文本
            submitText: '',
            variableText: [
                // {key: 'merchant_name', text: '客户名称'},
                // {key: 'customer_name', text: '门店名称'},
                // {key: 'invite_url', text: '等位号码'},
                // {key: 'wait_num', text: '等位URL'},
            ],
            //光标的位置
            cursor: {
                position: 0,
                textContent: '',
                range: null, // 保存 Range 对象以便准确定位
                marker: null // 保存marker节点，用于在点击变量按钮时标记光标位置
            }
        };
    },
    computed: {
        variableArr() {
            return this.variableText.map((item) => {
                return {
                    ...item,
                    baseHTML: `<div contentEditable="false" class="editor-variable">${item.text}<span data-delete="true" class="iconClose">X</span></div>`
                };
            });
        }
    },
    watch: {
        defaultHTML(newVal) {
            if (newVal) {
                let html = newVal;
                this.variableArr.map((item) => {
                    let key = '${' + item.key + '}';
                    html = html.replaceAll(key, item.baseHTML);
                });
                this.editorHTML = html;
            }
        },
        editorHTML: {
            handler(newVal) {
                this.previewText = this.HTMLtoText(newVal);
                this.submitText = this.HTMLtoSubmitText(newVal);
                let obj = {
                    editorHTML: this.editorHTML,
                    previewText: this.previewText,
                    submitText: this.submitText
                };
                this.$emit('change', obj);
            },
            deep: true
        },
        variable: {
            handler(newVal) {
                if (newVal?.length) {
                    let today = Date.intlDateTimeFormat({ timestamp: Date.now(), format: 'YYYY-MM-DD' });
                    this.variableText = newVal.map((item) => {
                        if (item.isTime) {
                            item.value = `${today} hh:mm`;
                        }
                        return item;
                    });
                }
            },
            immediate: true
        }
    },
    methods: {
        blurFun() {
            // 移除marker（如果存在）
            let container = this.$refs['contentWrp'];
            if (container) {
                this.removeMarker(container);
            }
            // 移除所有零宽空格后再保存
            let html = this.$refs['contentWrp'].innerHTML;
            // 从文本节点中移除零宽空格
            html = html.replace(/\u200b/g, '');
            this.editorHTML = html;
        },
        // 在点击变量按钮前保存光标位置（mousedown事件）
        saveCursorBeforeInsert() {
            let container = this.$refs['contentWrp'];
            if (!container) return;

            let sel = document.getSelection();
            if (sel.rangeCount > 0) {
                let range = sel.getRangeAt(0);
                // 检查range是否在容器内
                if (container.contains(range.startContainer) || container === range.startContainer) {
                    try {
                        // 使用marker节点标记位置（更可靠的方法）
                        this.insertMarker(range);
                    } catch (e) {
                        console.error('保存光标位置失败:', e);
                    }
                }
            }
        },
        // 在指定位置插入不可见的marker节点
        insertMarker(range) {
            let container = this.$refs['contentWrp'];
            if (!container) return;

            // 移除之前的marker（如果存在）
            this.removeMarker(container);

            try {
                // 创建marker节点
                let marker = document.createTextNode('\u200b'); // 零宽空格作为marker

                // 在range位置插入marker
                range.insertNode(marker);

                // 保存marker引用
                this.cursor.marker = marker;
            } catch (e) {
                console.error('插入marker失败:', e);
            }
        },
        // 移除marker节点
        removeMarker(container) {
            if (this.cursor.marker && this.cursor.marker.parentNode) {
                try {
                    this.cursor.marker.parentNode.removeChild(this.cursor.marker);
                } catch (e) {
                    // marker已被移除，忽略
                }
            }
            this.cursor.marker = null;
        },
        addVariableFun(item) {
            if (this.$permissionIntercept(this.$route.name)) return;

            this.$nextTick(() => {
                let container = this.$refs['contentWrp'];
                if (!container) return;

                let sel = document.getSelection();
                let range = null;

                // 优先使用marker节点定位
                if (this.cursor.marker && this.cursor.marker.parentNode) {
                    try {
                        range = document.createRange();
                        range.setStartBefore(this.cursor.marker);
                        range.collapse(true);
                        // 移除marker
                        this.cursor.marker.parentNode.removeChild(this.cursor.marker);
                        this.cursor.marker = null;
                    } catch (e) {
                        // marker已失效，继续尝试其他方法
                        this.cursor.marker = null;
                    }
                }

                // 如果marker方法失败，尝试使用保存的range对象
                if (!range && this.cursor.range) {
                    try {
                        let savedRange = this.cursor.range.cloneRange();
                        // 检查 range 是否仍然有效（在容器内）
                        if (container.contains(savedRange.startContainer) || container === savedRange.startContainer) {
                            range = savedRange;
                        }
                    } catch (e) {
                        // range 已失效，忽略
                    }
                }

                // 如果保存的 range 无效，尝试从当前 selection 获取
                if (!range && sel.rangeCount > 0) {
                    let currentRange = sel.getRangeAt(0);
                    if (container.contains(currentRange.startContainer) || container === currentRange.startContainer) {
                        range = currentRange.cloneRange();
                    }
                }

                // 如果仍然没有有效的 range，默认插入到容器末尾
                if (!range) {
                    range = document.createRange();
                    range.selectNodeContents(container);
                    range.collapse(false);
                }

                try {
                    // 创建变量元素
                    let tempDiv = document.createElement('div');
                    tempDiv.innerHTML = item.baseHTML;
                    let variableNode = tempDiv.firstChild;

                    // 给变量节点添加临时标记，用于DOM更新后定位
                    let tempId = 'temp-var-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
                    variableNode.setAttribute('data-temp-id', tempId);

                    // 在光标位置插入变量
                    range.deleteContents();
                    range.insertNode(variableNode);

                    // 更新 editorHTML（这会触发DOM重新渲染）
                    this.editorHTML = container.innerHTML;

                    // 等待DOM更新完成后，重新定位光标到变量后面
                    this.$nextTick(() => {
                        try {
                            let updatedContainer = this.$refs['contentWrp'];
                            if (!updatedContainer) return;

                            // 通过临时标记找到变量节点
                            let targetVariable = updatedContainer.querySelector(`[data-temp-id="${tempId}"]`);

                            if (targetVariable) {
                                // 保存变量节点的文本内容，用于后续定位
                                let variableText = targetVariable.textContent;

                                // 移除临时标记
                                targetVariable.removeAttribute('data-temp-id');

                                // 定位光标到变量节点后面
                                let newRange = document.createRange();
                                let newSel = document.getSelection();

                                // 设置光标到变量节点后面
                                newRange.setStartAfter(targetVariable);
                                newRange.collapse(true);

                                newSel.removeAllRanges();
                                newSel.addRange(newRange);

                                // 重新获取光标位置
                                this.getCursorPosition();

                                // 更新editorHTML以移除临时属性（在下一个tick中，避免影响光标）
                                this.$nextTick(() => {
                                    let finalContainer = this.$refs['contentWrp'];
                                    if (finalContainer) {
                                        // 更新editorHTML
                                        this.editorHTML = finalContainer.innerHTML;

                                        // 再次恢复光标位置（通过查找变量节点）
                                        this.$nextTick(() => {
                                            try {
                                                // 通过变量文本内容查找变量节点
                                                let variables = finalContainer.querySelectorAll('.editor-variable');
                                                let targetVar = null;
                                                for (let i = 0; i < variables.length; i++) {
                                                    if (variables[i].textContent === variableText) {
                                                        targetVar = variables[i];
                                                        break;
                                                    }
                                                }

                                                if (targetVar) {
                                                    let restoreRange = document.createRange();
                                                    let restoreSel = document.getSelection();
                                                    restoreRange.setStartAfter(targetVar);
                                                    restoreRange.collapse(true);
                                                    restoreSel.removeAllRanges();
                                                    restoreSel.addRange(restoreRange);
                                                }
                                                this.getCursorPosition();
                                            } catch (e) {
                                                this.getCursorPosition();
                                            }
                                        });
                                    }
                                });
                            } else {
                                // 如果找不到变量节点，将光标设置到容器末尾
                                let newRange = document.createRange();
                                let newSel = document.getSelection();
                                newRange.selectNodeContents(updatedContainer);
                                newRange.collapse(false);
                                newSel.removeAllRanges();
                                newSel.addRange(newRange);
                                this.getCursorPosition();
                            }
                        } catch (e) {
                            console.error('恢复光标位置失败:', e);
                            // 失败时至少更新光标位置
                            this.getCursorPosition();
                        }
                    });
                } catch (e) {
                    console.error('插入变量失败:', e);
                }
            });
        },
        editorClickFun(e) {
            if (this.$permissionIntercept(this.$route.name)) return;
            const { dataset } = e.target;
            //是否是删除变量
            if (dataset?.delete) {
                let editorVariableNode = e.target.parentNode;
                editorVariableNode.parentNode.removeChild(editorVariableNode);
            }
            this.getCursorPosition();
        },
        //获取光标的位置
        getCursorPosition() {
            let sel = document.getSelection();
            if (!sel.rangeCount) return;

            let range = sel.getRangeAt(0);

            // 保存 Range 对象的克隆，以便后续使用
            try {
                this.cursor.range = range.cloneRange();
            } catch (e) {
                this.cursor.range = null;
            }

            // 计算文本位置（保留用于兼容，但插入变量主要使用 range）
            let container = this.$refs['contentWrp'];
            if (!container) return;

            // 创建一个临时 range 来计算位置
            let calcRange = range.cloneRange();
            calcRange.selectNodeContents(container);
            calcRange.setEnd(range.startContainer, range.startOffset);

            // 获取范围内容并移除 HTML 标签，计算文本长度
            let textContent = calcRange.toString().replace(/\u200b/g, '');
            let pos = textContent.length;

            // 获取当前光标所在节点的文本内容
            let currentNodeText = '';
            if (range.startContainer) {
                if (range.startContainer.nodeType === Node.TEXT_NODE) {
                    currentNodeText = range.startContainer.textContent || '';
                } else if (range.startContainer.nodeType === Node.ELEMENT_NODE) {
                    currentNodeText = range.startContainer.textContent || '';
                }
                currentNodeText = currentNodeText.replace(/\u200b/g, '');
            }

            this.cursor.textContent = currentNodeText;
            this.cursor.position = pos;
        },
        //html转文本
        HTMLtoText(HTML) {
            // return HTML.replace(/<(style|script|iframe)[^>]*?>[\s\S]+?<\/\1\s*>/gi,'').replace(/<span[^>]+?>X<\/span>/g,'').replace(/<[^>]+?>/g,'').replace(/\s+/g,' ').replace(/ /g,' ').replace(/>/g,' ');
            let input = HTML.replace(/<(style|script|iframe)[^>]*?>[\s\S]+?<\/\1\s*>/gi, '')
                .replace(/<span[^>]+?>X<\/span>/g, '')
                .replace(/<div[^>]+?>/g, ' ')
                .replace(/<\/div>/g, ' ')
                .replace(/\u200b/g, ''); // 移除零宽空格
            this.variableText.forEach((item) => {
                let value = item.value;
                // 如果是积分相关的变量（point_num 或 remind_point），需要添加单位
                if (item.key === 'point_num' || item.key === 'remind_point') {
                    // 0和1使用point，其他使用points
                    let unit = value == 0 || value == 1 ? 'point' : 'points';
                    value = `${value} ${unit}`;
                }
                input = input.replaceAll(item.text, value);
            });
            return input;
        },
        HTMLtoSubmitText(HTML) {
            //格式：亲爱的${用户名字}，你好
            let input = HTML.replace(/<(style|script|iframe)[^>]*?>[\s\S]+?<\/\1\s*>/gi, '')
                .replace(/<span[^>]+?>X<\/span>/g, '')
                .replace(/<div[^>]+?>/g, '${')
                .replace(/<\/div>/g, '}')
                .replace(/\u200b/g, ''); // 移除零宽空格
            this.variableText.forEach((item) => {
                input = input.replaceAll(item.text, item.key);
            });
            return input;
        }
    }
};
</script>

<style lang="scss" scoped>
.editor {
    width: 100%;
    border: 1px solid #e6e6e6;
    /*padding: 1.57rem 2.85rem;*/
    min-height: 20rem;
    border-radius: 0.28rem;
    box-sizing: border-box;
    margin: 0;
    &--contentWrp {
        /*width: 50%;*/
        height: 100%;
        line-height: 2.85rem;
        -webkit-user-modify: read-write-plaintext-only;
        word-break: break-all !important;
        word-wrap: break-word !important;
        overflow-wrap: break-word !important;
        ::v-deep .editor-variable {
            line-height: 1.71rem;
            display: inline-block;
            padding: 0 0.42rem 0 0.42rem;
            background-color: #e3dcfd;
            border-radius: 0.28rem;
            font-size: 0.85rem;
            color: #695aff;
            margin: 0 0.41rem;
            font-weight: bolder;
            .iconClose {
                width: 1rem;
                height: 1rem;
                margin-right: 0;
                margin-left: 0.42rem;
                cursor: pointer;
                font-weight: bold;
            }
        }
        ::v-deep .no-ml {
            margin-left: 0;
        }
    }
    &--previewWrp {
        /*width: 50%;*/
        height: 100%;
        background-color: #fafafa;

        word-break: break-all !important;
        word-wrap: break-word !important;
        overflow-wrap: break-word !important;
    }
    &--variableWrp {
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
    }
}
.editor--contentWrp:empty::before {
    content: attr(placeholder);
    color: #999999;
}
[contenteditable] {
    outline: 0px solid transparent;
}
@media screen and (max-width: 960px) {
    .editor {
        min-height: 35rem;
    }
}
</style>
