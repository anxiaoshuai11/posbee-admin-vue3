import Vue from 'vue';

import permissions from './modules/permission';
import limitLength from './modules/limitLength';

// 注册全局指令

Vue.directive('permiss', permissions);
Vue.directive('limitLength', limitLength);
