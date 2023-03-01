
export default {
  namespaced: true,
  state: {
    meuns: [
      {
        title: '主页',
        icon: 'HomeIcon',
        route: 'home',
        i18nKey: 'home'
      },
      {
        title: '等位&预约',
        i18nKey: 'waitAndReservation',
        icon: 'HomeIcon',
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
        icon: 'UserIcon',
        route: 'apps-users-list',
      },
      {
        title: 'Chat',
        route: 'apps-chat',
        tag: '',
        icon: 'MessageSquareIcon',
      },
      {
        title: 'Merchant',
        route: 'apps-merchant-list',
        icon: 'MenuIcon',
      },
      // {
      //   title: 'CheckIn',
      //   route: 'apps-checkin-list',
      //   icon: 'MapPinIcon',
      // },
      {
        title: 'Feedback',
        route: 'apps-feedback-list',
        icon: 'InfoIcon',
      },
      {
        title: '系统管理',
        i18nKey: 'systemManagement',
        icon: 'HomeIcon',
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
