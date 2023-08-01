/**
 *@author: Jarvan
 *@date: 2023-05-05 13:18:05
 *@description: 菜单(列表)
 *@param:
 */
export default {
    namespaced: true,
    state: {
        actionPopup: {
            menuId: undefined,
            visible: false,
            //添加分组的路径
            pathForm: {
                menu: null,
                firstGroup: null,
                secondGroup: null
            }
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
