import Vue from 'vue'

//多语言替换{xxx}，例如：确认取消{customer_name}的预约？
Vue.prototype.langReplace = function (text, variable) {
  if(typeof variable === 'string') {
    return text.replace(/{[^>]+?}/, variable)
  }
  //如果是数组则要替换多个
  if(variable instanceof Array) {
    let str = text
    variable.map(item => {
      str = str.replace(/{[^>]+?}/, item)
    })
    return str
  }
}
