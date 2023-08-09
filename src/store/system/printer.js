import {language_list} from '@/api/modules/language'
import {
    printing_detail,
    order_test_print_receipt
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
                if(res.extendJson) {
                    res.extendJson = JSON.parse(res.extendJson)
                }
                if(res.dingStyleIds) {
                    res.dingStyleIds = JSON.parse(res.dingStyleIds)
                }
                if(res.ticketConfig) {
                    res.ticketConfig = JSON.parse(res.ticketConfig)
                }
                if(res.languageIds) {
                    res.languageIds = JSON.parse(res.languageIds)
                }
                commit('SCHEME_DETAIL', res)
            })
        },
        //打印测试单
        orderTestPrintReceipt({state}) {
            return new Promise((resolve, reject) => {
                //判断是否关联了打印机
                if(state.schemeDetail.printerIp) {
                    let params = {
                        merchantId: $store.state.user.merchantDetail.merchantId,
                        orderId: 0,
                        schemeId: state.schemeDetail.id
                    }
                    order_test_print_receipt(params).then((res) => {
                        if(res) {
                            resolve(res)
                        }else {
                            reject(res)
                        }
                    }).catch((err) => {
                        reject(err)
                    })
                }else {
                    reject()
                }
            })
        }
    }
}
