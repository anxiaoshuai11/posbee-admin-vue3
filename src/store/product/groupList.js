/**
 *@author: Jarvan
 *@date: 2023-05-05 13:18:05
 *@description: 菜单分组(列表)
 *@param:
 */
export default {
  namespaced: true,
  state: {
    actionPopup: {
      menuId: undefined,
      visible: false,
      //要滚动到的节点
      scrollNode: ''
    },
  },
  getters: {},
  mutations: {
    SET_ACTION_POPUP(state, actionPopup) {
      state.actionPopup = actionPopup
    },
    // SET_ACTION_FORM(state, actionForm) {
    //   for(let key in actionForm) {
    //     state.actionForm[key] = actionForm[key]
    //   }
    // }
  },
  actions: {

  },
}
