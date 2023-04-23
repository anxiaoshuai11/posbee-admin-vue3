
export default {
  namespaced: true,
  state: {
    //当前选中的一级分组
    curFirstGroup: {}
  },
  getters: {},
  mutations: {
    SET_CUR_FIRST_GROUP(state, curFirstGroup) {
      state.curFirstGroup = curFirstGroup
    }
  },
  actions: {

  },
}
