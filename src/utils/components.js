// 全局引入自定义组件
import Vue from 'vue'
import AppendInput from '@/components/AppendInput/AppendInput.vue'
import Modal from '@/components/Modal/Modal.vue'
import Pagination from '@/components/Pagination/index.vue'
import SmsTemplate from '@/components/SmsTemplate/SmsTemplate.vue'
import CheckBtn from '@/components/CheckBtn/CheckBtn.vue'
import SmsEditor from '@/components/SmsEditor/SmsEditor.vue'
import LineTitle from '@/components/LineTitle/LineTitle.vue'
import IconCloseSVG from '@/components/IconCloseSVG/IconCloseSVG.vue'
import RightNavDrawer from '@/components/RightNavDrawer/RightNavDrawer.vue'
import SubNav from '@/components/SubNav/SubNav.vue'
import MobileDatePicker from '@/components/MobileDatePicker/MobileDatePicker.vue'
import MoveSort from '@/components/MoveSort/MoveSort.vue'
import SubTitle from '@/components/SubTitle/SubTitle.vue'
import AppCollapse from '@/components/AppCollapse/AppCollapse.vue'
import AppCollapseItem from '@/components/AppCollapse/AppCollapseItem.vue'
import SortTableModal from '@/components/SortTableModal/SortTableModal.vue'
import Tab from '@/components/Tab/Tab.vue'
import TableSet from '@/components/TableSet/TableSet.vue'
import PTable from '@/components/PTable/PTable.vue'
import PSidebar from '@/components/PSidebar/PSidebar.vue'
import PUpload from '@/components/PUpload/PUpload.vue'
import PDragUpload from '@/components/PDragUpload/PDragUpload.vue'
import SubmitButton from '@/components/SubmitButton/SubmitButton.vue'
import PCropperModal from '@/components/PCropperModal/PCropperModal.vue'
import HomeMenu from '@/components/HomeMenu/HomeMenu.vue'
import NumRangeLimit from '@/components/NumRangeLimit/NumRangeLimit.vue'
import PlusIcon from '@/components/PlusIcon/PlusIcon.vue'
import XIcon from '@/components/XIcon/XIcon.vue'
import PswAuthModal from '@/components/PswAuthModal/PswAuthModal.vue'
import vSelect from 'vue-select'
import NavCard from '@/components/NavCard/NavCard.vue'
import MaskMenu from '@/components/MaskMenu/MaskMenu.vue'
import PswExpiredModal from '@/components/PswExpired/PswExpiredModal'

vSelect.props.searchable = false;

Vue.component('AppendInput', AppendInput)
Vue.component('Modal', Modal)
Vue.component('Pagination', Pagination)
Vue.component('SmsTemplate', SmsTemplate)
Vue.component('CheckBtn', CheckBtn)
Vue.component('SmsEditor', SmsEditor)
Vue.component('LineTitle', LineTitle)
Vue.component('IconCloseSVG', IconCloseSVG)
Vue.component('RightNavDrawer', RightNavDrawer)
Vue.component('SubNav', SubNav)
Vue.component('MobileDatePicker', MobileDatePicker)
Vue.component('MoveSort', MoveSort)
Vue.component('SubTitle', SubTitle)
Vue.component('AppCollapse', AppCollapse)
Vue.component('AppCollapseItem', AppCollapseItem)
Vue.component('SortTableModal', SortTableModal)
Vue.component('Tab', Tab)
Vue.component('TableSet', TableSet)
Vue.component('PTable', PTable)
Vue.component('PSidebar', PSidebar)
Vue.component('PUpload', PUpload)
Vue.component('PDragUpload', PDragUpload)
Vue.component('SubmitButton', SubmitButton)
Vue.component('PCropperModal', PCropperModal)
Vue.component('HomeMenu', HomeMenu)
Vue.component('NumRangeLimit', NumRangeLimit)
Vue.component('PswAuthModal', PswAuthModal)
Vue.component('PlusIcon', PlusIcon)
Vue.component('XIcon', XIcon)
Vue.component('v-select', vSelect)
Vue.component('NavCard', NavCard)
Vue.component('MaskMenu',MaskMenu)
Vue.component('PswExpiredModal',PswExpiredModal)
