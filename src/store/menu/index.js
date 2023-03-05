
export default {
  namespaced: true,
  state: {
    meuns: [
      {
        title: '主页',
        icon: require('../../assets/image/menus/home.svg'),
        activeIcon: require('../../assets/image/menus/home-active.svg'),
        route: 'home',
        i18nKey: 'home'
      },
      {
        title: '等位&预约',
        i18nKey: 'waitAndReservation',
        icon: require('../../assets/image/menus/wait-pre.svg'),
        activeIcon: require('../../assets/image/menus/wait-pre-active.svg'),
        // tagVariant: 'light-warning',
        children: [
          {
            title: '等位管理',
            route: 'wait',
            i18nKey: 'waitManagement'
          },
          {
            title: '预约管理',
            route: 'pre',
            i18nKey: 'preManagement'
          },
        ],
      },
      {
        title: 'Customer',
        i18nKey: 'customerManagement',
        icon: require('../../assets/image/menus/customer.svg'),
        activeIcon: require('../../assets/image/menus/customer-active.svg'),
        route: 'apps-users-list',
        children: [
          {
            title: 'Customer',
            route: 'apps-users-list',
            i18nKey: 'customerManagement',
          },
          {
            title: '客户标签',
            route: 'customer-tags',
            i18nKey: 'customerTags',
          },
        ]
      },
      {
        title: 'Chat',
        route: 'apps-chat',
        tag: '',
        icon: require('../../assets/image/menus/chat.svg'),
        activeIcon: require('../../assets/image/menus/chat-active.svg'),
      },
      {
        title: 'Merchant',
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
        title: 'Feedback',
        route: 'apps-feedback-list',
        icon: require('../../assets/image/menus/feedback.svg'),
        activeIcon: require('../../assets/image/menus/feedback-active.svg'),
      },
      {
        title: '系统管理',
        i18nKey: 'systemManagement',
        icon: require('../../assets/image/menus/setting.svg'),
        activeIcon: require('../../assets/image/menus/setting-active.svg'),
        // tagVariant: 'light-warning',
        children: [
          {
            title: '账号中心',
            route: 'account',
            i18nKey: 'accountCenter',
          },
          {
            title: '设备管理',
            route: 'device',
            i18nKey: 'deviceSetting',
          },
        ],
      },
    ],
  },
  getters: {},
  mutations: {
    UPDATE_CHAT_TAG(state, tag) {
      state.meuns[1].tag = tag
    },
  },
  actions: {},
}
