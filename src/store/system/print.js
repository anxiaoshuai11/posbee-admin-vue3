
export default {
    namespaced: true,
    state: {
        //方案名称
        typeOption: [],
        //方案类型
        diningStyleOption: [],
        //提示音
        cueToneOption: [],
        //打印份数
        copiesOption: [],
    },
    getters: {},
    mutations: {
        SET_TYPE_OPTION(state, typeOption) {
            state.typeOption  = typeOption
        },
        SET_DINING_STYLE_OPTION(state, diningStyleOption) {
            state.diningStyleOption = diningStyleOption
        },
        SET_CUE_TONE_OPTION(state, cueToneOption) {
            state.cueToneOption = cueToneOption
        },
        SET_COPIES_OPTION(state, copiesOption) {
            state.copiesOption = copiesOption
        }
    },
    actions: {

    }
}
