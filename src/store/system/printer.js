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
        schemeId: null,
        //当前编辑弹窗默认的activeIndex
        defaultActiveIndex: 0
    },
    getters: {

    },
    mutations: {
        LANGUAGE_LIST(state, languageList) {
            state.languageList = languageList
        },
        SUBMIT_PARAMS(state, submitParams) {
            let list = Object.keys(submitParams)
            if(list.length === 0) {
                state.submitParams = {}
            }else {
                for (let key in submitParams) {
                    state.submitParams[key] = submitParams[key]
                }
            }
        },
        SCHEME_DETAIL(state, schemeDetail) {
            state.schemeDetail = schemeDetail
        },
        SCHEME_ID(state, schemeId) {
            state.schemeId = schemeId
        },
        DEFAULT_ACTIVE_INDEX(state, defaultActiveIndex) {
            state.defaultActiveIndex = defaultActiveIndex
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
                let extendJson = res.extendJson ? JSON.parse(res.extendJson) : {}
                if(extendJson){
                    res.extendJson = extendJson
                }
                let ticketConfig = res.ticketConfig ? JSON.parse(res.ticketConfig) : {}
                if(ticketConfig) {
                    res.ticketConfig = ticketConfig
                }
                let languageIds = res.languageIds ? JSON.parse(res.languageIds) : {}
                if(languageIds) {
                    res.languageIds = languageIds
                }
                commit('SCHEME_DETAIL', res)
            })
        }
    }
}
