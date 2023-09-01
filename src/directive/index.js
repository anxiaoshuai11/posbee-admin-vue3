import Vue from "vue";

import permissions from "./modules/permission"

// 注册全局指令

Vue.directive("permiss", permissions);