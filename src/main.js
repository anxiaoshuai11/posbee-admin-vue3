import Vue from 'vue';
import { ToastPlugin, ModalPlugin } from 'bootstrap-vue';
import VueCompositionAPI from '@vue/composition-api';

import i18n from '@/libs/i18n';
import router from './router';
import store from './store';
import Print from 'vue-print-nb';
import App from './App.vue';

// element的全局主题
import './assets/scss/element/variables.scss';
import 'element-ui/lib/theme-chalk/display.css';
// Global Components
import './global-components';

// 3rd party plugins
import '@axios';
import '@/libs/acl';
import '@/libs/portal-vue';
import '@/libs/clipboard';
import '@/libs/toastification';
import '@/libs/sweet-alerts';
import '@/libs/vue-select';
import '@/libs/tour';

// Axios Mock Adapter
// import '@/@fake-db/db';

import './utils/time';

import './utils/vant';
// 全局引入vant 样式
import 'vant/lib/index.css';

// 全局引入bootstrap-vue
import './utils/bootstrap';

// 全局引入front-ui-admin
import './utils/frontAdmin';

/// 全局引入表单校验组件
import './utils/form';

// 全局引入element
import './utils/element';

// 引入toast提示
import './utils/message';

// 全局引入自定义组件
import './utils/components';
import './assets/font/index.css';

// 全局引入自定义指令
import './directive/index';

import { langReplace, langReplaceColor, debounceFun, throttleFun, selectDictLabel, formatBy100, except100, deepClone, stringJoint, copyFun } from './utils/tools';
import { copyMultipleTimes } from './utils/common';
import { permissionIntercept } from './utils/permission';
import { dealPrice } from './utils/calculate';

Vue.prototype.langReplace = langReplace;
Vue.prototype.langReplaceColor = langReplaceColor;
Vue.prototype.deepClone = deepClone;
Vue.prototype.debounceFun = debounceFun;
Vue.prototype.throttleFun = throttleFun;
Vue.prototype.selectDictLabel = selectDictLabel;
Vue.prototype.formatBy100 = formatBy100;
Vue.prototype.except100 = except100;
Vue.prototype.$permissionIntercept = permissionIntercept;
Vue.prototype.$confirm = MessageBox.confirm;
Vue.prototype.stringJoint = stringJoint;
Vue.prototype.$copyFun = copyFun;
Vue.prototype.$copyMultipleTimes = copyMultipleTimes;
Vue.prototype.dealPrice = dealPrice;
// BSV Plugin Registration
Vue.use(ToastPlugin);
Vue.use(ModalPlugin);

// Composition API
Vue.use(VueCompositionAPI);

Vue.use(Print);

import * as VueGoogleMaps from 'vue2-google-maps';
import { MessageBox } from 'element-ui';
Vue.use(VueGoogleMaps, {
    load: {
        key: 'AIzaSyDUeQ5qx5kojkQaHv6TtBV3fPwzEc98tro',
        libraries: 'places',
        region: 'US',
        language: 'en'
    }
});

// Feather font icon - For form-wizard
// * Shall remove it if not using font-icons of feather-icons - For form-wizard
require('@core/assets/fonts/feather/iconfont.css'); // For form-wizard

// import core styles
require('@core/scss/core.scss');

// import assets styles
require('@/assets/scss/style.scss');

Vue.config.productionTip = false;
// 安装全局事件总线
new Vue({
    router,
    store,
    i18n,
    beforeCreate() {
        Vue.prototype.$bus = this;
    },
    render: (h) => h(App)
}).$mount('#app');
