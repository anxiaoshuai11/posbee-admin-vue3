export default {
    namespaced: true,
    state: {
        modal: 'list',
        mealDetail: {
            visible: false,
            mealId: undefined,
            orderType: undefined,
            startTime: 0,
            endTime: 0
        },
        tasteDetail: {
            visible: false,
            optionId: undefined,
            orderType: undefined,
            startTime: 0,
            endTime: 0
        },
        customReportDetail: {
            visible: false,
            name: '',
            mobile: 0,
            total: 0
        },
        printInfo: {
            visible: false
        }
    },
    getters: {},
    mutations: {
        UPDATE_MODAL(state, modal) {
            state.modal = modal
        },
        SET_MEAL_DETAIL(state, mealDetail){
            state.mealDetail=mealDetail
        },
        SET_TASTE_DETAIL(state, tasteDetail){
            state.tasteDetail=tasteDetail
        },
        SET_CUSTOM_DETAIL(state, customReportDetail){
            state.customReportDetail=customReportDetail
        },
        SET_PRINT_INFO(state, printInfo){
            state.printInfo=printInfo
        }
    },
}
