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
            route: '',
            //关联的分组路径信息
            addMealPath: null,
            copy: false // 是否是复制按钮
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
