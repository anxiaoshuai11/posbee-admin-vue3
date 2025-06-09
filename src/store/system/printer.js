import { language_list } from '@/api/modules/language';
import { printing_detail, language_detail_map_key, order_test_print, get_printer_scheme_list } from '@/api/modules/printer';
import $store from '@/store/index';
import { foregroundTicket } from '@/dictionary/template/foregroundTicket';
import { kitchenTicket } from '@/dictionary/template/kitchenTicket';
import { labelTicket } from '@/dictionary/template/labelTicket';
import { transactionTicket } from '@/dictionary/template/transactionTicket';
import { packerTicket } from '@/dictionary/template/packerTicket';
import { printerStorage } from '@/utils/printerStorage';
import i18n from '@/libs/i18n';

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
        defaultActiveIndex: 0,
        //小票的就餐方式多语言
        orderTypeLanguage: {},
        //当前选中的小票语言列表
        ticketLanguage: [],
        //当前设置小票样式的语言
        language: null,
        //小票字号的滑块
        sliderValue: 50,
        //行间距
        lineSpacing: 3,
        // 打印范围类型
        rangeModalType: 1,
        // 当前打印方案
        currentScheme: {
            type: 3, // 后厨
            rangeMode: 0 // 0 复杂 1 简单
        },

        // 打印方案列表
        schemeList: [],
        // 搜索字段
        keyword: '',
        //奶茶机的配置(用于标签小票的奶茶机二维码的显示)
        bubbleTeaMachineSetting: null
    },
    getters: {},
    mutations: {
        LANGUAGE_LIST(state, languageList) {
            state.languageList = languageList;
        },
        SUBMIT_PARAMS(state, submitParams) {
            let list = Object.keys(submitParams);
            if (list.length === 0) {
                state.submitParams = {};
            } else {
                for (let key in submitParams) {
                    if (submitParams[key]) {
                        state.submitParams[key] = JSON.parse(JSON.stringify(submitParams[key]));
                    }
                }
            }
        },
        SCHEME_DETAIL(state, schemeDetail) {
            state.schemeDetail = schemeDetail;
        },
        SCHEME_ID(state, schemeId) {
            state.schemeId = schemeId;
        },
        DEFAULT_ACTIVE_INDEX(state, defaultActiveIndex) {
            state.defaultActiveIndex = defaultActiveIndex;
        },
        ORDER_TYPE_LANGUAGE(state, orderTypeLanguage) {
            state.orderTypeLanguage = orderTypeLanguage;
        },
        SET_TICKET_LANGUAGE(state, ticketLanguage) {
            state.ticketLanguage = ticketLanguage;
        },
        SET_LANGUAGE(state, language) {
            state.language = language;
        },
        SET_SLIDER_VALUE(state, sliderValue) {
            state.sliderValue = sliderValue;
        },
        SET_LINE_SPACING(state, lineSpacing) {
            state.lineSpacing = lineSpacing;
        },
        SET_RANGE_TYPE(state, rangeModalType) {
            state.rangeModalType = rangeModalType;
        },
        SET_CURRENT_SCHEME(state, currentScheme) {
            state.currentScheme = currentScheme;
        },
        SET_KEYWORD(state, keyword) {
            state.keyword = keyword;
        },
        SET_BUBBLE_TEA_MACHINE_SETTING(state, bubbleTeaMachineSetting) {
            state.bubbleTeaMachineSetting = bubbleTeaMachineSetting;
        }
    },
    actions: {
        //获取全部语言
        getLanguageList({ commit }) {
            return new Promise((resolve, reject) => {
                const { merchantDetail } = $store.state.user;
                language_list(merchantDetail.merchantId).then((data) => {
                    commit('LANGUAGE_LIST', data);
                    resolve(data);
                });
            });
        },
        printingDetail({ state, commit }, schemeId) {
            return new Promise((resolve) => {
                printing_detail(schemeId).then((res) => {
                    if (res.extendJson) {
                        res.extendJson = JSON.parse(res.extendJson);
                    }
                    if (res.dingStyleIds) {
                        res.dingStyleIds = JSON.parse(res.dingStyleIds);
                    }
                    if (res.ticketConfig) {
                        res.ticketConfig = JSON.parse(res.ticketConfig);

                        //判断当前的方案中是否有缺失的字段，有缺就进行补充
                        let defaultOptions = null;
                        if (res?.type === 1) {
                            defaultOptions = foregroundTicket();
                        } else if (res?.type === 2) {
                            defaultOptions = kitchenTicket();
                        } else if (res?.type === 3) {
                            defaultOptions = labelTicket();
                        } else if (res?.type === 4) {
                            defaultOptions = transactionTicket();
                        } else if (res?.type === 5) {
                            defaultOptions = packerTicket();
                        }
                        if (defaultOptions) {
                            for (let type in defaultOptions) {
                                let curOption = defaultOptions[type];
                                //判断是否有这个模块，没有的话则新增
                                if (!res.ticketConfig?.hasOwnProperty(type)) {
                                    res.ticketConfig[type] = defaultOptions[type];
                                } else {
                                    for (let key in curOption) {
                                        //other比较特殊兼容旧数据，如果没有slider_0值，则将slider_all赋值给slider_0
                                        if (type === 'other' && !res.ticketConfig[type]?.hasOwnProperty('slider_0')) {
                                            res.ticketConfig.other.slider_0 = res.ticketConfig.other.slider_all;
                                        } else if (!res.ticketConfig[type]?.hasOwnProperty(key) && defaultOptions[type]?.hasOwnProperty(key)) {
                                            //判断如果方案不是最新的缺少字段，则进行补充缺少的字段
                                            res.ticketConfig[type][key] = defaultOptions[type][key];
                                        }
                                    }
                                }
                            }
                        }
                    }
                    if (res.languageIds) {
                        res.languageIds = JSON.parse(res.languageIds);
                    }
                    resolve(res);
                    // commit('SCHEME_DETAIL', res);
                });
            });
        },
        //获取商家的配置的多语言信息
        languageDetailMapKey({ commit }, keyId = 2) {
            return new Promise((resolve, reject) => {
                let params = {
                    //需要配置多语言的字段id
                    keyId,
                    //字段类型 1:菜单 2:菜单分组 3:餐品名称 4:餐品描述 5:餐品规格 6:口味加料库 7:口味加料库-选项 8:就餐方式 9:快速备注
                    keyType: 8,
                    merchantId: $store.state.user.merchantDetail.merchantId
                };
                language_detail_map_key(params).then((res) => {
                    commit('ORDER_TYPE_LANGUAGE', res);
                    resolve(res);
                });
            });
        },
        //测试单打印结果查询
        testPrintResult() {
            return new Promise((resolve, reject) => {
                order_test_print({ orderId: 0 })
                    .then((res) => {
                        resolve(res);
                    })
                    .catch((err) => {
                        reject(err);
                    });
            });
        },
        // 获取打印方案列表
        getPrinterSchemeList({ state, commit }, start) {
            return new Promise((resolve, reject) => {
                get_printer_scheme_list($store.state.user.merchantDetail.merchantId).then((datas) => {
                    let schemeList = [...datas.printingSchemeForRangeVOList];
                    // 动态插入未配置
                    // if (datas.mealRangeList.length > 0 || datas.materialRangeList.length > 0) {
                    schemeList.push({
                        name: i18n.t('noSetMeal'),
                        id: null,
                        printerIp: null,
                        rangeMode: 1,
                        type: null
                    });
                    // }
                    state.schemeList = schemeList;
                    // 刚进来 或者 当前在未配置时刷新没有未配置配置项了 需要重置到第一个
                    // || (!state.currentScheme.id && datas.mealRangeList.length == 0 && datas.materialRangeList.length == 0)
                    if (start) {
                        commit('SET_RANGE_TYPE', schemeList[0].rangeMode);
                        commit('SET_CURRENT_SCHEME', schemeList[0]);
                    }
                    // 更新当前打印方案 一般保存后调用
                    // if (state.currentScheme.id && !start) {
                    //     // 找到这一条
                    //     const currentScheme = schemeList.find((item) => item.id == state.currentScheme.id);
                    //     commit('SET_RANGE_TYPE', currentScheme.rangeMode);
                    //     commit('SET_CURRENT_SCHEME', currentScheme);
                    // }
                    resolve();
                });
            });
        },
        // 添加新的 actions 来处理 IndexedDB 操作
        async pushOrRemoveSimpleGroup({ commit }, item) {
            await printerStorage.pushOrRemoveItem('simpleGroup', item);
        },

        async pushOrRemoveSimpleMeal({ commit }, item) {
            await printerStorage.pushOrRemoveItem('simpleMeal', item);
        },

        async pushOrRemoveSimpleModifier({ commit }, item) {
            await printerStorage.pushOrRemoveItem('simpleModifier', item);
        },

        async pushOrRemoveSimpleModifierGroup({ commit }, item) {
            await printerStorage.pushOrRemoveItem('simpleModifierGroup', item);
        },
        // 获取所有简单模式数据
        async loadSimpleDatas({ commit }) {
            const [groups, meals, modifiers, modifierGroups] = await Promise.all([
                printerStorage.getList('simpleGroup'),
                printerStorage.getList('simpleMeal'),
                printerStorage.getList('simpleModifier'),
                printerStorage.getList('simpleModifierGroup')
            ]);
            return { groups, meals, modifiers, modifierGroups };
        },

        // 添加新的 actions 来处理 IndexedDB 操作
        async pushOrRemoveComplexGroup({ commit }, item) {
            await printerStorage.pushOrRemoveItem('complexGroup', item);
        },

        async pushOrRemoveComplexMeal({ commit }, item) {
            await printerStorage.pushOrRemoveItem('complexMeal', item);
        },
        // 清空所有数据
        async clearAllDatas({ commit }) {
            await Promise.all([
                printerStorage.clearType('simpleGroup'),
                printerStorage.clearType('simpleMeal'),
                printerStorage.clearType('simpleModifier'),
                printerStorage.clearType('simpleModifierGroup'),
                printerStorage.clearType('complexGroup'),
                printerStorage.clearType('complexMeal')
            ]);
        },
        // 获取所有复杂模式数据
        async loadComplexDatas({ commit }) {
            const [groups, meals] = await Promise.all([printerStorage.getList('complexGroup'), printerStorage.getList('complexMeal')]);
            return { groups, meals };
        }
    }
};
