import { get_msg_list, get_msg_detail, add_msg, send_again, fail_send, get_month_send_num } from '@/api/modules/message';
export default {
    namespaced: true,
    state: {
        info: {
            content: '', //短信内容
            sendTime: new Date(), //发送时间
            sendType: 1, //会员范围
            sendNum: 0, //本次发送条数
            startDate: null, //定时日期
            startTime: null, //定时时间
            images: '', //图片
            selectedTag: [], //选中的标签
            selectedFlavors: [], //选中的口味选项
            selectedTags: [], //选中的客户标签
            pointFilter: 0 //人数
        },
        msgDetail: {},
        monthSendNum: 0
    },
    getters: {},
    mutations: {
        SET_MESSAGE_INFO(state, info) {
            for (let key in info) {
                state.info[key] = info[key];
            }
        },
        SET_MESSAGE_DETAIL(state, detail) {
            state.msgDetail = detail;
        },
        SET_MONTH_SEND_NUM(state, monthSendNum) {
            state.monthSendNum = monthSendNum;
        },
        SET_TABLE_TOTAL(state, total) {
            state.tableTotal = total;
        }
    },
    actions: {
        //获取详情
        getDetail({ commit }, param) {
            return new Promise(async (resolve, reject) => {
                const detail = await get_msg_detail(param);
                commit('SET_MESSAGE_DETAIL', detail);
                resolve(detail);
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
                try {
                    const data = await add_msg(param);
                    resolve();
                } catch (err) {
                    reject(err); // 让外部能捕获错误
                }
            });
        }
    }
};
