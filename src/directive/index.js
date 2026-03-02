import Vue from 'vue';

import permissions from './modules/permission';
import resourcePermission from './modules/resourcePermission';
import limitLength from './modules/limitLength';
import trim from './modules/trim';

// 注册全局指令

Vue.directive('permiss', permissions);
Vue.directive('resource-permiss', resourcePermission);
Vue.directive('limitLength', limitLength);
Vue.directive('trim', trim);
