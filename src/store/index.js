import Vue from 'vue';
import Vuex from 'vuex';
import persistedState from 'vuex-persistedstate';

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
import StoreHelper from '../utils/storeHelper';
import { $wrapStore } from '../utils/storeHelper';
import demand from './demand/index';
import message from './message/index';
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
            'app-ecommerce': ecommerceStoreModule
        },
        strict: process.env.DEV,
        // 配置
        plugins: [
            persistedState({
                // 默认使用localStorage来固化数据，也可使用sessionStorage，配置一样
                storage: window.sessionStorage,
                reducer(val) {
                    // 此时，当count发生改变的时候，就会调用此函数，并且val的值为当前state对象，return的值为当前本地存储的value值（本地存储的key值为vuex）
                    return {
                        app: val.app,
                        appConfig: val.appConfig,
                        user: val.user
                    };
                }
            })
        ]
    },
    []
); // Common模块不要reset

// export default new Vuex.Store({
//     modules: {
//         app,
//         appConfig,
//         verticalMenu,
//         user,
//         menu,
//         im,
//         merchant,
//         wait,
//         pre,
//         recommend,
//         menuList,
//         groupList,
//         chargingList,
//         mealList,
//         pay,
//         system,
//         printer,
//         order,
//         // statement,
//         taxList,
//         report,
//         'app-ecommerce': ecommerceStoreModule,
//     },
//     strict: process.env.DEV,
//     // 配置
//     plugins: [
//         persistedState({
//             // 默认使用localStorage来固化数据，也可使用sessionStorage，配置一样
//             storage: window.sessionStorage,
//             reducer(val)  {
//                 // 此时，当count发生改变的时候，就会调用此函数，并且val的值为当前state对象，return的值为当前本地存储的value值（本地存储的key值为vuex）
//                 return {
//                     app: val.app,
//                     appConfig: val.appConfig,
//                     user: val.user
//                 }
//             }
//         }),
//     ],
// })
