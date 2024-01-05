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
  Upload,
  Table,
  TableColumn,
  Dropdown,
  DropdownMenu,
  DropdownItem,
  Popover,
  Cascader,
  Checkbox,
  Loading,
  Collapse,
  CollapseItem,
  Switch
} from 'element-ui'
import langEN from 'element-ui/lib/locale/lang/en' // 引入英文语言包
import localezhhans from 'element-ui/lib/locale/lang/zh-CN' // 引入中文语言包
import { setLocale } from 'element-ui/lib/locale'
import locale from 'element-ui/lib/locale'

// 中英文切换
const curLocale = localStorage.getItem('posbee_lang')
if (!curLocale || curLocale === 'en') {
  locale.use(langEN)
}

// 挂载到$message上
Vue.component(Pagination.name, Pagination)
Vue.component(Dialog.name, Dialog)
Vue.component(Tag.name, Tag)
Vue.component(DatePicker.name, DatePicker)
Vue.component(TimePicker.name, TimePicker)
Vue.component(Button.name, Button)
Vue.component(ColorPicker.name, ColorPicker)
Vue.component(Upload.name, Upload)
Vue.component(Table.name, Table)
Vue.component(TableColumn.name, TableColumn)
Vue.component(Cascader.name, Cascader)
Vue.component(Collapse.name, Collapse)
Vue.component(CollapseItem.name, CollapseItem)
Vue.component(Switch.name, Switch)

Vue.use(Dropdown);
Vue.use(DropdownMenu);
Vue.use(DropdownItem);
Vue.use(Popover);
Vue.use(Checkbox)
Vue.use(Loading)
