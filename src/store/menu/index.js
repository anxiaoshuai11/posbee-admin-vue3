import i18n from '@/libs/i18n'
export default {
  namespaced: true,
  state: {
    meuns: [
      {
        //主页
        title: 'home',
        icon: require('../../assets/image/menus/home.svg'),
        activeIcon: require('../../assets/image/menus/home-active.svg'),
        route: 'home',
      },
      {
        //菜单管理
        title: '菜单',
        icon: require('../../assets/image/menus/home.svg'),
        activeIcon: require('../../assets/image/menus/home-active.svg'),
        route: 'product',
      },
      {
        //等位&预约
        title: '等位&预约',
        icon: require('../../assets/image/menus/wait-pre.svg'),
        activeIcon: require('../../assets/image/menus/wait-pre-active.svg'),
        route: 'wait-pre',
      },
      {
        //订单
        title: 'order',
        icon: require('../../assets/image/menus/feedback.svg'),
        activeIcon: require('../../assets/image/menus/feedback-active.svg'),
        route: 'order',
      },
      // {
      //   //等位&预约
      //   title: 'waitAndReservation',
      //   icon: require('../../assets/image/menus/wait-pre.svg'),
      //   activeIcon: require('../../assets/image/menus/wait-pre-active.svg'),
      //   // tagVariant: 'light-warning',
      //   children: [
      //     {
      //       //等位管理
      //       title: 'waitManagement',
      //       route: 'wait',
      //     },
      //     {
      //       //预约管理
      //       title: 'preManagement',
      //       route: 'pre',
      //     },
      //   ],
      // },
      {
        //客户
        title: 'customer',
        icon: require('../../assets/image/menus/customer.svg'),
        activeIcon: require('../../assets/image/menus/customer-active.svg'),
        route: 'customer',
      },
      // {
      //Customer
      // title: 'customer',
      // icon: require('../../assets/image/menus/customer.svg'),
      // activeIcon: require('../../assets/image/menus/customer-active.svg'),
      // route: 'apps-users-list',
      // children: [
      //   {
      //     //customerManagement
      //     title: 'customerManagement',
      //     route: 'apps-users-list',
      //   },
      //   {
      //     //客户标签
      //     title: 'customerTags',
      //     route: 'customer-tags',
      //   },
      // ]
      // },
      //支付
      {
        title: '支付',
        icon: require('../../assets/image/menus/customer.svg'),
        activeIcon: require('../../assets/image/menus/customer-active.svg'),
        route: 'pay',
      },
      {
        //chat
        title: 'chat',
        route: 'apps-chat',
        tag: '',
        icon: require('../../assets/image/menus/chat.svg'),
        activeIcon: require('../../assets/image/menus/chat-active.svg'),
      },
      {
        //merchant
        title: 'merchant',
        route: 'apps-merchant-list',
        icon: require('../../assets/image/menus/merchant.svg'),
        activeIcon: require('../../assets/image/menus/merchant-active.svg'),
      },
      // {
      //   title: 'CheckIn',
      //   route: 'apps-checkin-list',
      //   icon: 'MapPinIcon',
      // },
      {
        //反馈
        title: 'feedback',
        route: 'apps-feedback-list',
        icon: require('../../assets/image/menus/feedback.svg'),
        activeIcon: require('../../assets/image/menus/feedback-active.svg'),
      },
      // {
      //   //系统管理
      //   title: 'systemManagement',
      //   icon: require('../../assets/image/menus/setting.svg'),
      //   activeIcon: require('../../assets/image/menus/setting-active.svg'),
      //   // tagVariant: 'light-warning',
      //   children: [
      //     {
      //       //账号中心
      //       title: 'accountCenter',
      //       route: 'account',
      //     },
      //     {
      //       //设备管理
      //       title: 'deviceSetting',
      //       route: 'device',
      //     },
      //   ],
      // },
      //系统
      {
        title: '系统管理',
        icon: require('../../assets/image/menus/setting.svg'),
        activeIcon: require('../../assets/image/menus/setting-active.svg'),
        route: 'system',
      },
    ],
  },
  getters: {},
  mutations: {
    UPDATE_CHAT_TAG(state, tag) {
      state.meuns[3].tag = tag
    },
  },
  actions: {},
}
