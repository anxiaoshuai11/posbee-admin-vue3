import Vue from 'vue';
import VueRouter from 'vue-router';
import store from '@/store';
import i18n from '@/libs/i18n';

// Routes
// import { canNavigate } from '@/libs/acl/routeProtection'
// import {
//   isUserLoggedIn,
//   getUserData,
//   getHomeRouteForLoggedInUser,
// } from '@/auth/utils'
import apps from './routes/apps';
import dashboard from './routes/dashboard';
import pages from './routes/pages';
import formsTable from './routes/forms-tables';
import waitPre from './routes/wait-pre';
import home from './routes/home';
import system from './routes/system';
import customer from './routes/customer';
import product from './routes/product';
import order from './routes/order';
import online from './routes/online';
import pay from './routes/pay';
import report from './routes/report';
import printer from './routes/printer';
import coupon from './routes/coupon';
import marketing from './routes/marketing';
import organization from './routes/organization';
import storeRoutes from './routes/store';
import milkTea from './routes/milkTea';
import review from './routes/review';
import excelJson from './routes/excelJson';
Vue.use(VueRouter);

const noAuthRoute = ['auth-login', 'auth-register', 'auth-forgot-password'];

const routes = [
    { path: '/', redirect: { name: 'home' } },
    ...apps,
    ...dashboard,
    ...formsTable,
    ...pages,
    // 主页
    ...home,
    // 等位和预约
    ...waitPre,
    //订单
    ...order,
    // Online
    ...online,
    //营销
    ...marketing,
    // 支付
    ...pay,
    // 系统管理
    ...system,
    ...customer,
    ...product,
    // 报表
    ...report,
    // 打印
    ...printer,
    // 优惠券
    ...coupon,
    // 组织
    ...organization,
    // 门店管理
    ...storeRoutes,
    // 奶茶
    ...milkTea,
    ...review,
    ...excelJson,
    {
        path: '*',
        redirect: 'error-404'
    }
];

const router = new VueRouter({
    mode: 'hash',
    base: './',
    scrollBehavior() {
        return { x: 0, y: 0 };
    },
    routes: routes
});

//重写路由的push方法
const VueRouterPush = VueRouter.prototype.push;
VueRouter.prototype.push = function push(to) {
    return VueRouterPush.call(this, to).catch((err) => err);
};

router.beforeEach((to, from, next) => {
    const { user } = store.state;

    if (noAuthRoute.includes(to.name)) {
        next();
    } else if (user.userInfo) {
        // 没有token，没有visitToken，并且不在登录页面，则回到登录页面
        if (!user.userInfo.token && !user.visitToken && to.name !== 'auth-login') {
            next({ name: 'auth-login' });
        }
        // if(!user.userInfo.merchantId && to.name !== 'apps-merchant-add') {
        //     next({name: 'apps-merchant-add'})
        // }

        next();
    } else {
        next({ name: 'auth-login' });
    }
});

// ? For splash screen
// Remove afterEach hook if you are not using splash screen
router.afterEach(() => {
    // Remove initial loading
    const appLoading = document.getElementById('loading-bg');
    if (appLoading) {
        appLoading.style.display = 'none';
    }
});

export default router;
