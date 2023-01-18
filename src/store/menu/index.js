export default {
  namespaced: true,
  state: {
    meuns: [
      {
        title: '主页',
        icon: 'HomeIcon',
        route: 'home',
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
      {
        title: 'CheckIn',
        route: 'apps-checkin-list',
        icon: 'MapPinIcon',
      },
      {
        title: 'Feedback',
        route: 'apps-feedback-list',
        icon: 'InfoIcon',
      },
      {
        title: '等位&预约',
        icon: 'HomeIcon',
        // tagVariant: 'light-warning',
        children: [
          {
            title: '等位管理',
            route: 'wait',
          },
          {
            title: '预约管理',
            route: 'pre',
          },
        ],
      },
      {
        title: '系统管理',
        icon: 'HomeIcon',
        // tagVariant: 'light-warning',
        children: [
          {
            title: '账号中心',
            route: 'account',
          },
          {
            title: '设置管理',
            route: 'setting',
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
