export default {
    namespaced: true,
    state: {
        //保存订单状态的配置
        orderStatusOption: [],
        //来源渠道
        sourceOption: []
    },
    getters: {},
    mutations: {
        SET_ORDER_STATUS_OPTION(state, orderStatusOption) {
            state.orderStatusOption = orderStatusOption;
        },
        SET_SOURCE_OPTION(state, sourceOption) {
            state.sourceOption = sourceOption;
        }
    },
    actions: {}
};
