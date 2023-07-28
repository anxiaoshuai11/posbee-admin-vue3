import {language_list} from '@/api/modules/language'
import {
    printing_detail
} from '@/api/modules/printer'
import $store from '@/store/index'

export default {
    namespaced: true,
    state: {
        //全部语言
        languageList: [],
        //需要提交的打印方案信息
        submitParams: {},
        //方案的详情
        schemeDetail: {},
        //当前方案的id
        schemeId: null
    },
    getters: {

    },
    mutations: {
        LANGUAGE_LIST(state, languageList) {
            state.languageList = languageList
        },
        SUBMIT_PARAMS(state, submitParams) {
            for (let key in submitParams) {
                state.submitParams[key] = submitParams[key]
            }
        },
        SCHEME_DETAIL(state, schemeDetail) {
            state.schemeDetail = schemeDetail
        },
        SCHEME_ID(state, schemeId) {
            state.schemeId = schemeId
        }
    },
    actions: {
        //获取全部语言
        getLanguageList({commit}) {
           return new Promise((resolve, reject) => {
               const {merchantDetail} = $store.state.user
               language_list(merchantDetail.merchantId).then((data) => {
                   commit('LANGUAGE_LIST', data)
                   resolve(data)
               })
           })
        },
        printingDetail({state, commit}) {
            printing_detail(state.schemeId).then(res => {
                if(data.extendJson) {
                    data.extendJson = JSON.parse(data.extendJson)
                }
                if(data.dingStyleIds) {
                    data.dingStyleIds = JSON.parse(data.dingStyleIds)
                }
                if(data.ticketConfig) {
                    data.ticketConfig = JSON.parse(data.ticketConfig)
                }
                if(data.languageIds) {
                    data.languageIds = JSON.parse(data.languageIds)
                }
                commit('SCHEME_DETAIL', res)
            })
        }
    }
}
