import i18n from '@/libs/i18n';

export default {
    namespaced: true,
    state: {
        keepAliveList: ['sales-report', 'menu-meal-sale-report'],
        meuns: [
            {
                //主页
                title: 'home',
                icon: require('../../assets/image/menus/home.svg'),
                activeIcon: require('../../assets/image/menus/home-active.svg'),
                route: 'home'
            },
            {
                //菜单管理
                title: 'menu',
                icon: require('../../assets/image/menus/menu.svg'),
                activeIcon: require('../../assets/image/menus/menu-active.svg'),
                route: 'product'
            },
            {
                //门店管理
                title: 'storeManagement',
                route: 'store',
                icon: require('../../assets/image/menus/organization.svg'),
                activeIcon: require('../../assets/image/menus/organization-active.svg')
            },
            // {
            //     // 优惠券
            //     title: 'couponText',
            //     icon: require('../../assets/image/menus/coupon.svg'),
            //     activeIcon: require('../../assets/image/menus/coupon-active.svg'),
            //     route: 'coupon'
            // },
            {
                // 营销
                title: 'marketing',
                icon: require('../../assets/image/menus/marketing.svg'),
                activeIcon: require('../../assets/image/menus/marketing-active.svg'),
                route: 'marketing'
            },
            {
                //订单
                title: 'order',
                icon: require('../../assets/image/menus/order.svg'),
                activeIcon: require('../../assets/image/menus/order-active.svg'),
                route: 'order'
            },
            //支付
            {
                title: 'payAndTax',
                icon: require('../../assets/image/menus/pay-tax.svg'),
                activeIcon: require('../../assets/image/menus/pay-tax-active.svg'),
                route: 'pay'
            },
            // {
            //     //merchant
            //     title: 'merchant',
            //     route: 'apps-merchant-list',
            //     icon: require('../../assets/image/menus/merchant.svg'),
            //     activeIcon: require('../../assets/image/menus/merchant-active.svg'),
            // },
            {
                //organization
                title: 'organization',
                route: 'organization',
                icon: require('../../assets/image/menus/organization.svg'),
                activeIcon: require('../../assets/image/menus/organization-active.svg')
            },
            // {
            //     //客户
            //     title: 'customer',
            //     icon: require('../../assets/image/menus/customer.svg'),
            //     activeIcon: require('../../assets/image/menus/customer-active.svg'),
            //     route: 'customer'
            // },
            {
                //报表
                title: 'reportForm',
                icon: require('../../assets/image/menus/report.svg'),
                activeIcon: require('../../assets/image/menus/report-active.svg'),
                route: 'report'
            },
            {
                //打印机
                title: 'print',
                icon: require('../../assets/image/menus/parint.svg'),
                activeIcon: require('../../assets/image/menus/parint-active.svg'),
                route: 'printer'
            },
            {
                //等位&预约
                title: 'waitAndReservation',
                icon: require('../../assets/image/menus/wait-pre.svg'),
                activeIcon: require('../../assets/image/menus/wait-pre-active.svg'),
                route: 'wait-pre'
            },
            // {
            //     //反馈 =>隐藏
            //     title: 'feedback',
            //     route: 'apps-feedback-list',
            //     icon: require('../../assets/image/menus/feedback.svg'),
            //     activeIcon: require('../../assets/image/menus/feedback-active.svg'),
            // },
            // {
            //     //chat
            //     title: 'chat',
            //     route: 'apps-chat',
            //     tag: '',
            //     icon: require('../../assets/image/menus/chat.svg'),
            //     activeIcon: require('../../assets/image/menus/chat-active.svg'),
            // },

            // {
            //   title: 'CheckIn',
            //   route: 'apps-checkin-list',
            //   icon: 'MapPinIcon',
            // },
            {
                title: 'interdevice',
                icon: require('../../assets/image/menus/milk-tea.svg'),
                activeIcon: require('../../assets/image/menus/milk-tea-active.svg'),
                route: 'milk-tea'
            },
            {
                //评论管理
                title: 'review',
                icon: require('../../assets/image/menus/review.svg'),
                activeIcon: require('../../assets/image/menus/review-active.svg'),
                route: 'review'
            },
            {
                //系统
                title: 'system',
                icon: require('../../assets/image/menus/setting.svg'),
                activeIcon: require('../../assets/image/menus/setting-active.svg'),
                route: 'system'
            }
        ]
    },
    getters: {},
    mutations: {
        // UPDATE_CHAT_TAG(state, tag) {
        //     state.meuns[3].tag = tag
        // },
        PUSH_KEEP_ALIVE_LIST(state, routeName) {
            if (state.keepAliveList.includes(routeName)) {
                return;
            }
            state.keepAliveList.push(routeName);
        },
        REMOVE_KEEP_ALIVE_LIST(state, routeName) {
            state.keepAliveList = state.keepAliveList.filter((item) => item !== routeName);
        }
    },
    actions: {}
};
