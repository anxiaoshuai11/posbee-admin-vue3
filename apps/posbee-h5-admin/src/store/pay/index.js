import { payment_setting_get } from '@/api/modules/pay';
export default {
    namespaced: true,
    state: {
        list: {}
    },
    getters: {},
    mutations: {
        UPDATE_ALL_SETTING(state, list) {
            state.list = list;
        }
    },
    actions: {
        getList({ commit }, params) {
            return new Promise(async (resolve, reject) => {
                const res = await payment_setting_get(params);
                if (res) {
                    commit('UPDATE_ALL_SETTING', res);
                    resolve();
                } else {
                    reject();
                }
            });
        }
    }
};
