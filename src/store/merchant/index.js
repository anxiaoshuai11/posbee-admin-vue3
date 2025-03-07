import { get_birthday_content, update_birthday_content } from '@/api/modules/merchant';

export default {
    namespaced: true,
    state: {
        //生日的短信文案
        birthdayContent: ''
    },
    getters: {},
    mutations: {
        SET_BIRTHDAY_CONTENT(state, birthdayContent) {
            state.birthdayContent = birthdayContent;
        }
    },
    actions: {
        //获取生日的短信内容
        getBirthdayContent({ commit }, merchantId) {
            return new Promise(async (resolve, reject) => {
                const res = await get_birthday_content(merchantId);
                if (res) {
                    commit('SET_BIRTHDAY_CONTENT', res.content);
                    resolve(res);
                } else {
                    reject();
                }
            });
        },
        //更新生日短信的内容
        updateBirthdayContent({ commit }, params) {
            return new Promise(async (resolve, reject) => {
                const res = await update_birthday_content(params);
                if (res) {
                    resolve();
                } else {
                    reject();
                }
            });
        }
    }
};
