/**
 *@author:
 *@date:
 *@description:
 *@param:
 */
import { get_list } from '@/api/modules/demand';
export default {
    namespaced: true,
    state: {
        list: [],
        loading: false
    },
    getters: {},
    mutations: {
        SET_LIST(state, infoData) {
            state.list = infoData;
        },
        SET_LOADING(state, bool) {
            state.loading = bool;
        }
    },
    actions: {
        getDemandList({ commit }, param) {
            commit('SET_LOADING', true);
            return new Promise(async (resolve, reject) => {
                const data = await get_list(param);
                if (data) {
                    data.list &&
                        data.list.map((item) => {
                            item.optionList.map((target) => {
                                target.price = target.price ? (target.price / 100).toFixed(2) : 0;
                            });
                        });
                    commit('SET_LIST', data.list);
                    commit('SET_LOADING', false);
                    resolve(data);
                }
            });
        }
    }
};
