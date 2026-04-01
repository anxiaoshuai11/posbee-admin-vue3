import { createRouter, createWebHashHistory } from 'vue-router'

const routes = [
    {
        path: '/',
        name: 'root',
        redirect: '/pos/home/home'
    },
    {
        path: '/pos/home/home',
        name: 'home',
        component: () => import('@/pos/home/home.vue')
    },
    {
        path: '/pos/ordering/ordering',
        name: 'ordering',
        component: () => import('@/pos/ordering/ordering.vue')
    },
    {
        path: '/pos/cart/cart',
        name: 'cart',
        component: () => import('@/pos/cart/cart.vue')
    },
    {
        path: '/pos/safeText/index',
        name: 'safeText',
        component: () => import('@/pos/safeText/index.vue')
    },
    {
        path: '/pos/freeMealDetail/index',
        name: 'freeMealDetail',
        component: () => import('@/pos/freeMealDetail/index.vue')
    },
    {
        path: '/pos/reward/index',
        name: 'reward',
        component: () => import('@/pos/reward/index.vue')
    },
    {
        path: '/pos/mine/mine',
        name: 'mine',
        component: () => import('@/pos/mine/mine.vue')
    },
    {
        path: '/pos/merchant/index',
        name: 'merchant',
        component: () => import('@/pos/merchant/index.vue')
    },
    {
        path: '/pos/login/index',
        name: 'login',
        component: () => import('@/pos/login/index.vue')
    },
    {
        path: '/pos/register/index',
        name: 'register',
        component: () => import('@/pos/register/index.vue')
    },
    {
        path: '/pos/resetPsw/index',
        name: 'resetPsw',
        component: () => import('@/pos/resetPsw/index.vue')
    },
    {
        path: '/pos/info/index',
        name: 'info',
        component: () => import('@/pos/info/index.vue')
    },
    {
        path: '/pos/order/index',
        name: 'order',
        component: () => import('@/pos/order/index.vue')
    },
    {
        path: '/pos/search/index',
        name: 'search',
        component: () => import('@/pos/search/index.vue')
    },
    {
        path: '/pos/mealDetail/index',
        name: 'mealDetail',
        component: () => import('@/pos/mealDetail/index.vue')
    },
    {
        path: '/pos/shop/index',
        name: 'shop',
        component: () => import('@/pos/shop/index.vue')
    },
    {
        path: '/pos/confirm/index',
        name: 'confirm',
        component: () => import('@/pos/confirm/index.vue')
    },
    {
        path: '/pos/confirm/upsell',
        name: 'upsell',
        component: () => import('@/pos/confirm/upsell.vue')
    },
    {
        path: '/pos/payment/index',
        name: 'payment',
        component: () => import('@/pos/payment/index.vue')
    },
    {
        path: '/pos/integral/index',
        name: 'integral',
        component: () => import('@/pos/integral/index.vue')
    },
    {
        path: '/pos/personal/index',
        name: 'personal',
        component: () => import('@/pos/personal/index.vue')
    },
    {
        path: '/pos/menu/index',
        name: 'menu',
        component: () => import('@/pos/menu/index.vue')
    },
    {
        path: '/pos/name/index',
        name: 'name',
        component: () => import('@/pos/name/index.vue')
    },
    {
        path: '/pos/mailbox/index',
        name: 'mailbox',
        component: () => import('@/pos/mailbox/index.vue')
    },
    {
        path: '/pos/psw/index',
        name: 'psw',
        component: () => import('@/pos/psw/index.vue')
    },
    {
        path: '/pos/wait/index',
        name: 'wait',
        component: () => import('@/pos/wait/index.vue')
    },
    {
        path: '/pos/reservation/index',
        name: 'reservation',
        component: () => import('@/pos/reservation/index.vue')
    },
    {
        path: '/pos/wpDetail/index',
        name: 'wpDetail',
        component: () => import('@/pos/wpDetail/index.vue')
    },
    {
        path: '/pos/wpDetail/reservationIndex',
        name: 'reservationIndex',
        component: () => import('@/pos/wpDetail/reservationIndex.vue')
    },
    {
        path: '/pos/address/index',
        name: 'address',
        component: () => import('@/pos/address/index.vue')
    },
    {
        path: '/pos/addDetail/index',
        name: 'addDetail',
        component: () => import('@/pos/addDetail/index.vue')
    },
    {
        path: '/pos/myOrder/index',
        name: 'myOrder',
        component: () => import('@/pos/myOrder/index.vue')
    },
    {
        path: '/pos/orderDetail/index',
        name: 'orderDetail',
        component: () => import('@/pos/orderDetail/index.vue')
    },
    {
        path: '/pos/orderDetail/result',
        name: 'orderResult',
        component: () => import('@/pos/orderDetail/result.vue')
    },
    {
        path: '/dineIn/qrOrder/index',
        name: 'qrOrder',
        component: () => import('@/dineIn/qrOrder/index.vue')
    },
    {
        path: '/pos/qrOrder/index',
        redirect: '/dineIn/qrOrder/index'
    },
    {
        path: '/dineIn/order/index',
        name: 'dineInOrder',
        component: () => import('@/dineIn/order/index.vue')
    },
    {
        path: '/dineIn/orderDetail/index',
        name: 'dineInOrderDetail',
        component: () => import('@/dineIn/orderDetail/index.vue')
    },
    {
        path: '/dineIn/qrAgain/index',
        name: 'dineInQrAgain',
        component: () => import('@/dineIn/qrAgain/index.vue')
    },
    {
        path: '/dineIn/qrRetry/index',
        name: 'dineInQrRetry',
        component: () => import('@/dineIn/qrRetry/index.vue')
    },
    {
        path: '/dineIn/paymentMethod/index',
        name: 'dineInPaymentMethod',
        component: () => import('@/dineIn/paymentMethod/index.vue')
    },
    {
        path: '/dineIn/confirm/index',
        name: 'dineInConfirm',
        component: () => import('@/dineIn/confirm/index.vue')
    },
    {
        path: '/dineIn/mealDetail/index',
        name: 'dineInMealDetail',
        component: () => import('@/dineIn/mealDetail/index.vue')
    },
    {
        path: '/dineIn/search/index',
        name: 'dineInSearch',
        component: () => import('@/dineIn/search/index.vue')
    },
    {
        path: '/pos/cropper/index',
        name: 'cropper',
        component: () => import('@/pos/cropper/index.vue')
    },
    {
        path: '/pos/webview/index',
        name: 'webview',
        component: () => import('@/pos/webview/index.vue')
    },
    {
        path: '/pos/searchAddress/searchAddress',
        name: 'searchAddress',
        component: () => import('@/pos/searchAddress/searchAddress.vue')
    },
    {
        path: '/pos/addressDetails/addressDetails',
        name: 'addressDetails',
        component: () => import('@/pos/addressDetails/addressDetails.vue')
    },
    {
        path: '/pos/googleMap/googleMap',
        name: 'googleMap',
        component: () => import('@/pos/googleMap/googleMap.vue')
    },
    {
        path: '/pos/repast/repast',
        name: 'repast',
        component: () => import('@/pos/repast/repast.vue')
    },
    {
        path: '/pos/waitReservation/index',
        name: 'waitReservation',
        component: () => import('@/pos/waitReservation/index.vue')
    },
    {
        path: '/pos/accountCancel/accountCancel',
        name: 'accountCancel',
        component: () => import('@/pos/accountCancel/accountCancel.vue')
    },
    {
        path: '/components/CunponModal/CunponModal',
        name: 'CunponModal',
        component: () => import('@/components/CunponModal/CunponModal.vue')
    },
    {
        path: '/components/CunponToolTips/CunponToolTips',
        name: 'CunponToolTips',
        component: () => import('@/components/CunponToolTips/CunponToolTips.vue')
    },
    {
        path: '/pos/paymentMethod/index',
        name: 'paymentMethod',
        component: () => import('@/pos/paymentMethod/index.vue')
    },
    {
        path: '/frontEats/home/index',
        name: 'frontEatsHome',
        //不限制宽度，全宽显示
        meta: { fullWidth: true },
        component: () => import('@/frontEats/home/index.vue')
    },
    {
        path: '/frontEats/contact/index',
        name: 'frontEatsContact',
        //不限制宽度，全宽显示
        meta: { fullWidth: true },
        component: () => import('@/frontEats/contact/index.vue')
    },
    {
        path: '/frontEats/privacyPolicy/index',
        name: 'privacyPolicy',
        //不限制宽度，全宽显示
        meta: { fullWidth: true },
        component: () => import('@/frontEats/privacyPolicy/index.vue')
    },
    {
        path: '/review/home/index',
        name: 'review',
        component: () => import('@/review/home/index.vue')
    },
    {
        path: '/review/memberRegisterPoints/index',
        name: 'memberRegisterPoints',
        component: () => import('@/review/memberRegisterPoints/index.vue')
    },
    {
        path: '/review/coupons/index',
        name: 'coupons',
        component: () => import('@/review/coupons/index.vue')
    }
]

const router = createRouter({
    history: createWebHashHistory(),
    routes,
    scrollBehavior() {
        return { top: 0, left: 0 }
    }
})

router.beforeEach((to, from, next) => {
    next()
})

router.afterEach((to, from) => {})

export default router
