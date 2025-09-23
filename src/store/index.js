import Vue from 'vue';
import Vuex from 'vuex';
import createPersistedState from 'vuex-persistedstate';

// Modules
import ecommerceStoreModule from '@/views/apps/e-commerce/eCommerceStoreModule';
import app from './app';
import appConfig from './app-config';
import verticalMenu from './vertical-menu';
import user from './user';
import menu from './menu';
import im from './im';
import merchant from './merchant/index';
import wait from './wait-pre/wait';
import pre from './wait-pre/pre';
import recommend from './product/recommend';
import menuList from './product/menuList';
import groupList from './product/groupList';
import chargingList from './product/chargingList';
import mealList from './product/mealList';
import pay from './pay';
import system from './system';
import printer from './system/printer';
import order from './order/order';
import coupon from './coupon/coupon';
// import statement from './statement'
import taxList from './pay/taxList';
import report from './report';
import review from './review/index';
import StoreHelper from '../utils/storeHelper';
import { $wrapStore } from '../utils/storeHelper';
import demand from './demand/index';
import message from './message/index';
import { debounceFun } from '../utils/tools';

Vue.use(Vuex);
Vue.use(StoreHelper);

export default $wrapStore(
    {
        modules: {
            app,
            appConfig,
            verticalMenu,
            user,
            menu,
            demand,
            im,
            merchant,
            wait,
            pre,
            recommend,
            menuList,
            groupList,
            chargingList,
            mealList,
            pay,
            system,
            printer,
            order,
            coupon,
            // statement,
            taxList,
            report,
            message,
            review,
            'app-ecommerce': ecommerceStoreModule
        },
        strict: process.env.DEV,
        // 配置
        plugins: [
            createPersistedState({
                key: 'front-admin',
                // 默认使用localStorage来固化数据，也可使用sessionStorage，配置一样
                // storage: {
                //     getItem: (key) => sessionStorage.getItem(key),
                //     setItem: (key, value) => {
                //         // 防抖写入（500ms 内多次触发只保存最后一次）
                //         debounceFun(() => {
                //             sessionStorage.setItem(key, value);
                //         }, 800)();
                //     },
                //     removeItem: (key) => sessionStorage.removeItem(key)
                // },
                storage: sessionStorage,
                paths: ['app', 'appConfig', 'user']
            })
        ]
    },
    []
); // Common模块不要reset
