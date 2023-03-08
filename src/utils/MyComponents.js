//全局引入自定义组件
import Vue from 'vue'
import AppendInput from '@/components/AppendInput/AppendInput'
import Modal from '@/components/Modal/Modal'
import Pagination from '@/components/Pagination/index.vue'
import SmsTemplate from '@/components/SmsTemplate/SmsTemplate.vue'
import CheckBtn from '@/components/CheckBtn/CheckBtn.vue'
import SmsEditor from '@/components/SmsEditor/SmsEditor.vue'
import LineTitle from '@/components/LineTitle/LineTitle.vue'
import IconCloseSVG from '@/components/IconCloseSVG/IconCloseSVG.vue'
import SideNavigation from '@/components/SideNavigation/SideNavigation'
import MobileDatePicker from '@/components/MobileDatePicker/MobileDatePicker'
import MoveSort from '@/components/MoveSort/MoveSort'

Vue.component('AppendInput',AppendInput)
Vue.component('Modal',Modal)
Vue.component('Pagination',Pagination)
Vue.component('SmsTemplate',SmsTemplate)
Vue.component('CheckBtn',CheckBtn)
Vue.component('SmsEditor',SmsEditor)
Vue.component('LineTitle',LineTitle)
Vue.component('IconCloseSVG',IconCloseSVG)
Vue.component('SideNavigation',SideNavigation)
Vue.component('MobileDatePicker',MobileDatePicker)
Vue.component('MoveSort',MoveSort)
