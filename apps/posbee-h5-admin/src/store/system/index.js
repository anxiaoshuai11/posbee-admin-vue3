import { language_list } from '@/api/modules/language';
export default {
    namespaced: true,
    state: {
        list: [],
        queryParams: {}
    },
    getters: {},
    mutations: {
        UPDATE_LIST(state, list) {
            state.list = list;
        },
        SET_QUERYPARAMS(state, params) {
            state.queryParams = params;
        }
    },
    actions: {
        getLanguageList({ commit }, merchantId) {
            return new Promise(async (resolve, reject) => {
                const res = await language_list(merchantId);
                if (res) {
                    commit('UPDATE_LIST', res);
                    resolve(res);
                } else {
                    reject();
                }
            });
        }
    }
};
