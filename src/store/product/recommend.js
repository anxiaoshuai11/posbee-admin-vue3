/**
*@author: Jarvan
*@date: 2023-05-05 13:18:05
*@description: 菜单(推荐)
*@param:
*/
export default {
  namespaced: true,
  state: {
    //当前选中的一级分组
    curFirstGroup: {},
    //当前选中的二级分组
    curSecondGroup: {},
    //当前选中的三级分组
    cueTertiaryGroup: {},
    //当前table列表对应的分组信息
    tableGroup: {}
  },
  getters: {},
  mutations: {
    SET_CUR_FIRST_GROUP(state, curFirstGroup) {
      state.curFirstGroup = curFirstGroup
    },
    SET_CUR_SECOND_GROUP(state, curSecondGroup) {
      state.curSecondGroup = curSecondGroup
    },
    SET_CUR_TERTIARY_GROUP(state, cueTertiaryGroup) {
      state.tertiaryGroup = cueTertiaryGroup
    },
    SET_TABLE_GROUP(state, tableGroup) {
      state.tableGroup = tableGroup
    }
  },
  actions: {

  }
}
