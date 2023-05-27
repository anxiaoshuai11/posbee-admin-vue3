import {
    language_list,
    language_remove
} from '@/api/modules/language'
export default {
    namespaced: true,
    state: {
        list: []
    },
    getters: {},
    mutations: {
        UPDATE_LIST(state, list) {
            state.list = list
        }
    },
    actions: {
        getLanguageList({ commit }, merchantId) {
            return new Promise(async (resolve, reject) => {
                const res = await language_list(merchantId)
                if (res) {
                    commit('UPDATE_LIST', res)
                    resolve(res)
                } else {
                    reject()
                }
            })
        },
        removeLanguage({ commit }, id){
            return new Promise(async (resolve, reject) => {
                const res = await language_remove(id)
                if(res){
                    resolve()
                }else{
                    reject()
                }
            })
        }
    },
}