import Vue from 'vue';
import FrontUiAdmin from 'front-ui-admin';
import 'front-ui-admin/front-ui-admin.css';
import { PTableColumn, PSelect, POption } from 'front-ui-admin';
Vue.component('PTableColumn', PTableColumn);
Vue.component('PSelect', PSelect);
Vue.component('POption', POption);
Vue.use(FrontUiAdmin);
