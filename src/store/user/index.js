export default {
  namespaced: true,
  state: {
    userInfo: null,
    merchantList: [],
    timeZone: 0,
    //短信的用量
    sendSmsNum: 0
  },
  getters: {},
  mutations: {
    UPDATE_USERINFO(state, userInfo) {
      state.userInfo = userInfo
    },
    UPDATE_MERCHANT_LIST(state, merchantList) {
      state.merchantList = merchantList
    },
    UPDATE_LAST_MERCHANT(state, merchentId) {
      state.userInfo.merchantId = merchentId
    },
    UPDATE_TIMEZONE(state, timeZone) {
      state.timeZone = timeZone
    },
    UPDATE_VIRTUALMOBILE(state, virtualMobile) {
      state.userInfo.virtualMobile = virtualMobile
    },
    UPDATE_SENDSMSNUM(state, sendSmsNum){
      state.sendSmsNum = sendSmsNum
    }
  },
  actions: {},
}
