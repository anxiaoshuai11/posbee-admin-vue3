import Vue from 'vue';
import FrontUiAdmin from 'front-ui-admin';
import 'front-ui-admin/front-ui-admin.css';
import { PTableColumn } from 'front-ui-admin';
Vue.component('PTableColumn', PTableColumn);
Vue.use(FrontUiAdmin);
