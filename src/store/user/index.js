export default {
  namespaced: true,
  state: {
    userInfo: {},
    merchantList: [],
    timeZone: 0,
    //短信的用量
    sendSmsNum: 0,
    //静默登录
    visitToken: null
  },
  getters: {},
  mutations: {
    UPDATE_USERINFO(state, userInfo) {
      state.userInfo = userInfo
    },
    UPDATE_MERCHANT_LIST(state, merchantList) {
      state.merchantList = merchantList
    },
    UPDATE_LAST_MERCHANT(state, merchantId) {
      state.userInfo.merchantId = merchantId
    },
    UPDATE_TIMEZONE(state, timeZone) {
      state.timeZone = timeZone
    },
    UPDATE_VIRTUALMOBILE(state, virtualMobile) {
      state.userInfo.virtualMobile = virtualMobile
    },
    UPDATE_SENDSMSNUM(state, sendSmsNum){
      state.sendSmsNum = sendSmsNum
    },
    UPDATE_VISIT_TOKEN(state, visitToken) {
      state.visitToken = visitToken
    },
  },
  actions: {
    //静默登录
    silentLogin({commit}, info) {
      commit('UPDATE_USERINFO', {})
      commit('UPDATE_TIMEZONE', info.timeZone)
      //短信用量
      commit('UPDATE_SENDSMSNUM', info.sendSmsNum)
      commit('UPDATE_LAST_MERCHANT', info.merchantId)
      commit('UPDATE_VIRTUALMOBILE', info.businessMobile)
    }
  },
}
