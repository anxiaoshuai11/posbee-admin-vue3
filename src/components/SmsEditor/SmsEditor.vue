<template>
  <div>
    <div class="editor d-flex">
      <div
        ref="contentWrp"
        class="editor--contentWrp"
        v-html="editorHTML"
        contentEditable
        @input="editorHTMLChange"
        @click="editorClickFun"
        @keyup="getCursorPosition"
        @blur="blurFun">

      </div>
      <div class="editor--previewWrp pl-4 pr-4 pt-4">
        <div class="color999">短信预览</div>
        <div class="mt-2 color333">{{previewText}}</div>
      </div>
    </div>
    <div class="editor--variableWrp mt-2  d-flex align-items-center">
      <span class="mr-2">插入变量</span>
      <div class="tag mr-1" v-for="(item, index) in variableArr" :key="index" @click="addVariableFun(item)">
        <span>{{item.text}}</span>
      </div>
    </div>
  </div>
</template>

<script>
  export default {
    props: {
      value: {
        type: String,
        default: () => {}
      }
    },
    data() {
      return {
        editorHTML: '',
        //预览文本
        previewText: '',
        //提交的文本
        submitText: '',
        variableText: ['客户名称', '门店名称', '等位号码', '等位URL'],
        //光标的位置
        cursor: {
          position: 0,
          textContent: ''
        }
      }
    },
    computed: {
      variableArr() {
        return this.variableText.map(item => {
          return {
            text: item,
            html: `<div contentEditable="false" class="editor-variable">${item}<img data-text="${item}" data-delete="true" class="iconClose" src="https://s3.us-east-2.amazonaws.com/www.posbee.com/posbee-h5-admin/wait-pre/icon-variable-delete.png" alt=""></div>`
          }
        })
      }
    },
    watch: {
      editorHTML:{
        handler(newVal) {
          this.previewText = this.HTMLtoText(newVal)
          this.HTMLtoSubmitText(newVal)
          this.$emit('input', newVal)
        },
        deep: true
      },
      value(newVal) {
        this.editorHTML = newVal
      }
    },
    methods: {
      editorHTMLChange(val) {

      },
      blurFun() {
        this.editorHTML = this.$refs['contentWrp'].innerHTML
      },
      addVariableFun(item) {
        this.$nextTick(() => {
          setTimeout(() => {
            const {editorHTML, cursor} = this
            let beforeText = String(cursor.textContent).substring(0, cursor.position)
            let afterText = String(cursor.textContent).substring(cursor.position)
            //格式：亲爱的${用户名字}，你好
            // let newSubmitText = beforeText + '${' + item.text + '}' + afterText
            let newText = beforeText + item.html + afterText

            this.editorHTML = String(editorHTML).replace(cursor.textContent, newText)
            // this.submitText =  String(editorHTML).replace(cursor.textContent, newSubmitText)
          }, 50)
        })
      },
      editorClickFun(e) {
        const {dataset} = e.target
        //是否是删除变量
        if(dataset?.delete) {
          let editorVariableNode = e.target.parentNode
          editorVariableNode.parentNode.removeChild(editorVariableNode)
        }
        this.getCursorPosition()
      },
      //获取光标的位置
      getCursorPosition () {
        const sel = document.getSelection();
        sel.modify("extend", "backward", "paragraphboundary");
        const pos = sel.toString().length;
        if (sel.anchorNode != undefined) sel.collapseToEnd();
        this.cursor.textContent = sel.focusNode.textContent
        this.cursor.position = pos
      },
      //html转文本
      HTMLtoText(HTML) {
        let input = HTML
        return input.replace(/<(style|script|iframe)[^>]*?>[\s\S]+?<\/\1\s*>/gi,'').replace(/<[^>]+?>/g,'').replace(/\s+/g,' ').replace(/ /g,' ').replace(/>/g,' ');
      },
      HTMLtoSubmitText(HTML) {
        let input = HTML
        return input.replace(/<(style|script|iframe)[^>]*?>[\s\S]+?<\/\1\s*>/gi,'').replace(/<img[^>]+?>/g,'').replace(/<div[^>]+?>/g,'${').replace(/<\/div>/g,'}')
      }
    }
  }

</script>

<style lang="scss" scoped>
.editor{
  width: 100%;
  border: 1px solid #E6E6E6;
  padding: 22px 40px;
  height: 280px;
  border-radius: 4px;
  box-sizing: border-box;
  &--contentWrp{
    width: 50%;
    height: 100%;
    line-height: 40px;
    ::v-deep .editor-variable{
      line-height: 24px;
      display: inline-block;
      padding: 0px 6px 0px 6px;
      background-color: #e3dcfd;
      border-radius: 4px;
      font-size: 12px;
      color: #695AFF;
      margin: 0 10px;
      .iconClose{
        width: 14px;
        height: 14px;
        margin-right: 0;
        margin-left: 5px;
        cursor: pointer;
      }
    }
  }
  &--previewWrp{
    width: 50%;
    height: 100%;
    background-color: #FAFAFA;
  }
  &--variableWrp{
      .tag{
        padding: 3px 7px;
        background-color: #e3dcfd;
        border-radius: 4px;
        cursor: pointer;
        span{
          font-size: 12px;
          color: #695AFF;
        }
      }
  }
}

[contenteditable] {
  outline: 0px solid transparent;
}
</style>
