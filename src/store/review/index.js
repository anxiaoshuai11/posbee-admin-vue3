export default {
    namespaced: true,
    state: {
        //是否开启评价管理
        featureEnabled: false
    },
    getters: {},
    mutations: {
        UPDATE_FEATURE_ENABLED(state, featureEnabled) {
            state.featureEnabled = featureEnabled;
        }
    },
    actions: {}
};
