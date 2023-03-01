
export default {
  namespaced: true,
  state: {
    //保存订单状态的配置
    orderStatusOption: [],
    //来源渠道
    sourceOption: [],
    //到达状态
    arrivalStateOption: [
      {label: '未到达', value: 1},
      {label: '部分到达', value: 5},
      {label: '全部到达', value: 6},
    ]
  },
  getters: {},
  mutations: {
    SET_ORDER_STATUS_OPTION(state, orderStatusOption) {
      state.orderStatusOption = orderStatusOption
    },
    SET_SOURCE_OPTION(state, sourceOption) {
      state.sourceOption = sourceOption
    }
  },
  actions: {
    //获取生日的短信内容
    // getBirthdayContent({commit}, merchantId) {
    //   return new Promise(async (resolve, reject) => {
    //     const res = await getBirthdayContent(merchantId)
    //     if (res) {
    //       commit('SET_BIRTHDAY_CONTENT', res.content)
    //       resolve(res)
    //     }else {
    //       reject()
    //     }
    //   })
    // },
  },
}
