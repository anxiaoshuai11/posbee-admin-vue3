export default {
    namespaced: true,
    state: {
        //评价管理配置
        reviewSettings: {}
    },
    getters: {},
    mutations: {
        UPDATE_REVIEW_SETTINGS(state, reviewSettings) {
            state.reviewSettings = reviewSettings;
        }
    },
    actions: {}
};
