import { createApp } from 'vue'
import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import dayjs from 'dayjs'
import App from './App.vue'
import router from './router/index.js'
import i18n from './locale/index.js'

import { langReplace, yuanPrice, pointsPrice, langReplaceColor } from '@/utils/common.js'
import { numberFilter } from '@/utils/filter.js'
import { gtagFun } from '@/utils/googleAnalytics.js'
import toastPlugin from '@/utils/toast.js'
import { Form as VeeForm, Field as VeeField } from 'vee-validate'

import ActionSheet from '@/components/ActionSheet/ActionSheet.vue'
import Modal from '@/components/Modal/Modal.vue'
import UniPopup from '@/components/UniPopup/UniPopup.vue'
import Drawer from '@/components/Drawer/Drawer.vue'
import ZbTooltip from '@/components/ZbTooltip/ZbTooltip.vue'
import { Progress, Toast, Collapse, CollapseItem, Switch } from 'vant';
import 'vant/es/progress/style'
import 'vant/es/toast/style'
import 'vant/es/collapse/style'
import 'vant/es/collapse-item/style'
import 'vant/es/switch/style'
import '@/assets/style/reset.css'
import '@/assets/style/utilities.scss'
import '@/assets/style/globalForm.scss'

const app = createApp(App)

const pinia = createPinia()
pinia.use(piniaPluginPersistedstate)

app.use(pinia)
app.use(router)
router.onError((err) => {
    console.error('[Vue Router]', err)
})
app.use(i18n)
app.use(toastPlugin)
app.use(Progress)
app.use(Toast)
app.use(Collapse)
app.use(CollapseItem)
app.use(Switch)
app.component('ActionSheet', ActionSheet)
app.component('Modal', Modal)
app.component('uni-popup', UniPopup)
app.component('Drawer', Drawer)
app.component('zb-tooltip', ZbTooltip)
app.component('VeeForm', VeeForm)
app.component('VeeField', VeeField)

app.config.globalProperties.langReplace = langReplace
app.config.globalProperties.yuanPrice = yuanPrice
app.config.globalProperties.pointsPrice = pointsPrice
app.config.globalProperties.langReplaceColor = langReplaceColor
app.config.globalProperties.$gtagFun = gtagFun
app.config.globalProperties.$numberFilter = numberFilter
app.config.globalProperties.numberFilter = numberFilter
app.config.globalProperties.$dayjs = dayjs

app.mount('#app')
