/**
 *@author:
 *@date:
 *@description:
 *@param:
 */
export default {
    namespaced: true,
    state: {
        couponId: ''
    },
    getters: {},
    mutations: {
        SETCOUPONID(state, couponId) {
            state.couponId = couponId;
        },
    },
    actions: {},
};
