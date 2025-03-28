import { get_msg_list, get_msg_detail, add_msg, get_member_ship_Scope, send_again, fail_send, get_month_send_num } from '@/api/modules/message';
export default {
    namespaced: true,
    state: {
        info: {
            content: '', //短信内容
            sendTime: new Date(), //发送时间
            sendType: 1, //会员范围
            sendNum: 0, //本次发送条数
            startDate: null, //定时日期
            startTime: null //定时时间
        },
        list: [],
        msgDetail: {},
        monthSendNum: 0
    },
    getters: {},
    mutations: {
        SET_MESSAGE_INFO(state, infoData) {
            state.info = infoData;
        },
        SET_MESSAGE_LIST(state, list) {
            state.list = list;
        },
        SET_MESSAGE_DETAIL(state, detail) {
            state.msgDetail = detail;
        },
        SET_MONTH_SEND_NUM(state, monthSendNum) {
            state.monthSendNum = monthSendNum;
        }
    },
    actions: {
        //获取列表
        getList({ commit }, param) {
            return new Promise(async (resolve, reject) => {
                const array = await get_msg_list(param);
                commit('SET_MESSAGE_LIST', array);
                resolve(array);
            });
        },
        //获取详情
        getDetail({ commit }, param) {
            return new Promise(async (resolve, reject) => {
                const detail = await get_msg_detail(param);
                commit('SET_MESSAGE_DETAIL', detail);
                resolve();
            });
        },
        //再次发送
        sendAgain({ commit }, param) {
            return new Promise(async (resolve, reject) => {
                const data = await send_again(param);
                resolve(data);
            });
        },
        //失败补发
        failSend({ commit }, param) {
            return new Promise(async (resolve, reject) => {
                const data = await fail_send(param);
                resolve();
            });
        },
        //获取当月群发短信数
        getMonthSendNum({ commit }, param) {
            return new Promise(async (resolve, reject) => {
                const data = await get_month_send_num(param);
                commit('SET_MONTH_SEND_NUM', data);
                resolve();
            });
        },
        //新增群发
        addMsg({ commit, dispatch }, param) {
            return new Promise(async (resolve, reject) => {
                const data = await add_msg(param);
                resolve();
            });
        },
        getMemberShipScope({ commit }, param) {
            return new Promise(async (resolve, reject) => {
                const data = await get_member_ship_Scope(param);
                resolve(data);
            });
        }
    }
};
