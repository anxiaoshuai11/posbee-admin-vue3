<template>
    <div>
        <b-row class="editor p-lg-20 pl-md-0 pr-md-0 pt-md-12">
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
                <div class="editor--previewWrp p-12 p-lg-28 p-md-24">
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
            <div class="tag mr-10 mb-12" v-for="(item, index) in variableArr" :key="index" @click="addVariableFun(item)">
                <span class="font-weight-bolder">{{ item.text }}</span>
            </div>
        </div>
    </div>
</template>

<script>
//https://blog.csdn.net/qq_43173415/article/details/113772693
//https://www.codenong.com/s1190000023633980/
import { dateFormate } from '@/utils/time';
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
                textContent: ''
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
                    let today = dateFormate(new Date(), 'yyyy-MM-dd');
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
            this.editorHTML = this.$refs['contentWrp'].innerHTML;
        },
        addVariableFun(item) {
            if (this.$permissionIntercept(this.$route.name)) return;
            this.$nextTick(() => {
                setTimeout(() => {
                    const { editorHTML, cursor } = this;
                    if (this.cursor.position === 1 && this.cursor.textContent.length === 1) {
                        this.editorHTML = this.editorHTML + item.baseHTML;
                    } else {
                        let beforeText = String(cursor.textContent).substring(0, cursor.position);
                        let afterText = String(cursor.textContent).substring(cursor.position);
                        let newText = beforeText + item.baseHTML + afterText;

                        this.editorHTML = String(editorHTML).replace(cursor.textContent, newText);
                    }
                }, 50);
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
            sel.modify('extend', 'backward', 'paragraphboundary');
            let pos = sel.toString().length;
            //解决光标消失问题
            if (pos === 0) {
                this.$refs['contentWrp'].appendChild(document.createTextNode('\u200b'));
                this.$nextTick(() => {
                    sel = document.getSelection();
                    pos = sel.toString().length;
                });
            }
            if (sel.anchorNode != undefined) sel.collapseToEnd();
            this.cursor.textContent = sel.focusNode.textContent;
            this.cursor.position = pos;
        },
        //html转文本
        HTMLtoText(HTML) {
            // return HTML.replace(/<(style|script|iframe)[^>]*?>[\s\S]+?<\/\1\s*>/gi,'').replace(/<span[^>]+?>X<\/span>/g,'').replace(/<[^>]+?>/g,'').replace(/\s+/g,' ').replace(/ /g,' ').replace(/>/g,' ');
            let input = HTML.replace(/<(style|script|iframe)[^>]*?>[\s\S]+?<\/\1\s*>/gi, '')
                .replace(/<span[^>]+?>X<\/span>/g, '')
                .replace(/<div[^>]+?>/g, ' ')
                .replace(/<\/div>/g, ' ');
            this.variableText.forEach((item) => {
                input = input.replaceAll(item.text, item.value);
            });
            return input;
        },
        HTMLtoSubmitText(HTML) {
            //格式：亲爱的${用户名字}，你好
            let input = HTML.replace(/<(style|script|iframe)[^>]*?>[\s\S]+?<\/\1\s*>/gi, '')
                .replace(/<span[^>]+?>X<\/span>/g, '')
                .replace(/<div[^>]+?>/g, '${')
                .replace(/<\/div>/g, '}');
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
