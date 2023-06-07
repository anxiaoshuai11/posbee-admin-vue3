/**
 *@author: Jarvan
 *@date: 2023-05-05 13:18:05
 *@description: 餐品(列表)
 *@param:
 */
export default {
    namespaced: true,
    state: {
        actionPopup: {
            visible: false,
            id: null,
            route: ''
        },
    },
    getters: {},
    mutations: {
        SET_ACTION_POPUP(state, actionPopup) {
            state.actionPopup = actionPopup
        }
    },
    actions: {},
}
