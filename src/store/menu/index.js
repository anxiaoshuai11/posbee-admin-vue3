export default {
  namespaced: true,
  state: {
    meuns: [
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
