
export default {
  namespaced: true,
  state: {
    meuns: [
      {
        title: '主页',
        icon: require('../../assets/image/svg/home.svg'),
        route: 'home',
        i18nKey: 'home'
      },
      {
        title: '等位&预约',
        i18nKey: 'waitAndReservation',
        icon: require('../../assets/image/svg/wait-pre.svg'),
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
        icon: require('../../assets/image/svg/customer.svg'),
        route: 'apps-users-list',
      },
      {
        title: 'Chat',
        route: 'apps-chat',
        tag: '',
        icon: require('../../assets/image/svg/chat.svg'),
      },
      {
        title: 'Merchant',
        route: 'apps-merchant-list',
        icon: require('../../assets/image/svg/merchant.svg'),
      },
      // {
      //   title: 'CheckIn',
      //   route: 'apps-checkin-list',
      //   icon: 'MapPinIcon',
      // },
      {
        title: 'Feedback',
        route: 'apps-feedback-list',
        icon: require('../../assets/image/svg/feedback.svg'),
      },
      {
        title: '系统管理',
        i18nKey: 'systemManagement',
        icon: require('../../assets/image/svg/setting.svg'),
        // tagVariant: 'light-warning',
        children: [
          {
            title: '账号中心',
            route: 'account',
            i18nKey: 'accountCenter',
          },
          {
            title: '设置管理',
            route: 'setting',
            i18nKey: 'settingManagement',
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
