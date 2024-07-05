/**
 *@author: Jarvan
 *@date: 2023-05-05 13:18:05
 *@description: 口味加料库(列表)
 *@param:
 */
export default {
    namespaced: true,
    state: {
        actionPopup: {
            visible: false,
            id: null,
            copy: false
        },
        // 一个是否打开口味加料库弹窗的标识
        mealClickPopup: false
    },
    getters: {},
    mutations: {
        SET_ACTION_POPUP(state, actionPopup) {
            state.actionPopup = actionPopup;
        },
        // SET_ACTION_FORM(state, actionForm) {
        //   for(let key in actionForm) {
        //     state.actionForm[key] = actionForm[key]
        //   }
        // }
        ACTION_POPUP_IS_CLOSE(state, mealClickPopup) {
            state.mealClickPopup = mealClickPopup;
        }
    },
    actions: {}
};
