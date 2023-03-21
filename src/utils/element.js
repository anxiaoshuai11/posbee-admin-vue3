import Vue from 'vue'
// import ElementUI from 'element-ui'
import {
  Pagination,
  Dialog,
  Tag,
  DatePicker,
  TimePicker,
  Button,
  ColorPicker,
  Steps,
  Step,
  Message,
} from 'element-ui'
import langEN from 'element-ui/lib/locale/lang/en' // 引入英文语言包
import localezhhans from 'element-ui/lib/locale/lang/zh-CN' // 引入英文语言包
import { setLocale } from 'element-ui/lib/locale'
import locale from 'element-ui/lib/locale'

// 中英文切换
const curLocale = localStorage.getItem('posbee_lang')
if (curLocale === 'en') {
  locale.use(langEN)
}

// 挂载到$message上
Vue.prototype.$message = Message
Vue.component(Pagination.name, Pagination)
Vue.component(Dialog.name, Dialog)
Vue.component(Tag.name, Tag)
Vue.component(DatePicker.name, DatePicker)
Vue.component(TimePicker.name, TimePicker)
Vue.component(Button.name, Button)
Vue.component(ColorPicker.name, ColorPicker)
