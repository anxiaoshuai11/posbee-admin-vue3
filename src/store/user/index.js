import {getVisitTimeList} from '@/api/modules/user'

export default {
  namespaced: true,
  state: {
    userInfo: {},
    merchantList: [],
    timeZone: 0,
    //短信的用量
    sendSmsNum: 0,
    //静默登录
    visitToken: null,
    //访问时间
    visitTimeObj: {}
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
    UPDATA_VISITTIME_LIST(state, visitTimeObj){
      state.visitTimeObj = visitTimeObj
    }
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
    },
    //获取visits time
    getVisitTimeList({commit}, params) {
      return new Promise(async (resolve, reject) => {
        const res = await getVisitTimeList(params)
        if (res) {
          commit('UPDATA_VISITTIME_LIST', res)
          resolve()
        }else {
          reject()
        }
      })
    }
  },
}
