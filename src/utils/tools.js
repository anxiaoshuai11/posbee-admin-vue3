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

//节流函数
Vue.prototype.throttleFun = function (func, delay=3000) {
  let timer = null
  let startTime = Date.now()
  return function () {
    // 结束时间
    let curTime = Date.now()
    // 间隔时间 = 延迟的时间 - （结束时间戳 - 开始时间戳）
    let interval = delay - (curTime - startTime)
    let th = this
    let args = arguments
    clearTimeout(timer)
    if (interval <= 0) {
      // 证明可以触发了
      func.apply(th, args)
      // 重新计算开始时间
      startTime = Date.now()
    } else {
      // 继续等待
      timer = setTimeout(func, interval)
    }
  }
}
