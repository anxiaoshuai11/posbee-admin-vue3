import Vue from 'vue';
import ElementUI from 'element-ui'
import {
  Pagination,
  Dialog,
  Tag,
  DatePicker,
  TimePicker,
  Button,
  ColorPicker,
  Steps,
  Step
} from 'element-ui';
import localeEn from 'element-ui/lib/locale/lang/en' // 引入英文语言包
import localezhhans from 'element-ui/lib/locale/lang/zh-CN' // 引入英文语言包
import { setLocale } from 'element-ui/lib/locale'

//中英文切换
let curLocale = localStorage.getItem('posbee_lang')
if(curLocale === 'zh-hans') {
  Vue.use(ElementUI, { locale: localezhhans })
}else {
  Vue.use(ElementUI, { locale: localeEn })
}



// Vue.component(Pagination.name, Pagination);
// Vue.component(Dialog.name, Dialog);
// Vue.component(Tag.name, Tag);
// Vue.component(DatePicker.name, DatePicker);
// Vue.component(TimePicker.name, TimePicker);
// Vue.component(Button.name, Button);
// Vue.component(ColorPicker.name, ColorPicker);
// Vue.component(Steps.name, Steps);
// Vue.component(Step.name, Step);
