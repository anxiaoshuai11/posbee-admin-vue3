export default {
    namespaced: true,
    state: {
        //积分规则配置
        pointsSetting: {}
    },
    getters: {},
    mutations: {
        UPDATE_POINTS_SETTING(state, pointsSetting) {
            state.pointsSetting = pointsSetting;
        }
    },
    actions: {}
};
