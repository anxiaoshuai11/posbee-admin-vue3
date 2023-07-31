
/**
 *@author: K
 *@date: 2023-07/27 16:25:54
 *@description: 税popup
 *@param:
 */
export default {
    namespaced: true,
    state: {
        actionPopup: {
            visible: false,
            taxType:'',
            // 密码验证成功后返回的code
            verifyCode: '',
        },
    },
    getters: {},
    mutations: {
        SET_ACTION_POPUP(state, actionPopup) {
            state.actionPopup = actionPopup
        }
    },
    actions: {

    },
}