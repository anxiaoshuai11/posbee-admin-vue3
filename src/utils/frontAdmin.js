import Vue from 'vue';
import FrontUiAdmin from 'front-ui-admin';
import 'front-ui-admin/front-ui-admin.css';
import { PTable, PInput, PScrollbar, PSelect, POption, POptionGroup, PSelectDropdown, PTableColumn, use, zhCN, en } from 'front-ui-admin';

// 配置front-ui-admin的语言包
const currentLang = localStorage.getItem('posbee_lang') || 'en';
if (currentLang === 'zh-hans' || currentLang === 'zh-CN') {
    // 使用中文语言包
    use(zhCN);
} else {
    // 使用英文语言包
    use(en);
}

Vue.component('PTable', PTable);
Vue.component('PTableColumn', PTableColumn);
Vue.component('PInput', PInput);
Vue.component('PScrollbar', PScrollbar);
Vue.component('PSelect', PSelect);
Vue.component('POption', POption);
Vue.component('POptionGroup', POptionGroup);
Vue.component('PSelectDropdown', PSelectDropdown);
Vue.use(FrontUiAdmin);
