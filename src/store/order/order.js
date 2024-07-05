/**
 *@author:
 *@date:
 *@description:
 *@param:
 */
export default {
    namespaced: true,
    state: {
        infoData: {
            visible: false,
            info: {}
        }
    },
    getters: {},
    mutations: {
        SET_infoData_POPUP(state, infoData) {
            state.infoData = infoData;
        }
    },
    actions: {}
};
