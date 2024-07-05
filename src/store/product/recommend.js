/**
 *@author: Jarvan
 *@date: 2023-05-05 13:18:05
 *@description: 菜单(推荐)
 *@param:
 */
import { publish_updates_detail } from '@/api/modules/product';
import $store from '../index.js';
import { formatAMPM } from '@/utils/time';
export default {
    namespaced: true,
    state: {
        //当前选中的一级分组
        curFirstGroup: {},
        //当前选中的二级分组
        curSecondGroup: {},
        //当前选中的三级分组
        curTertiaryGroup: {},
        // 菜单发布时间
        publiceTime: ''
    },
    getters: {
        curTableGroup(state) {
            if (state.curTertiaryGroup.menuId) {
                return state.curTertiaryGroup;
            }
            if (state.curSecondGroup.menuId) {
                return state.curSecondGroup;
            }
            return state.curFirstGroup;
        }
    },
    mutations: {
        SET_PUBLISH_TIME(state, publiceTime) {
            state.publiceTime = publiceTime;
        },
        SET_CUR_FIRST_GROUP(state, curFirstGroup) {
            state.curFirstGroup = curFirstGroup;
        },
        SET_CUR_SECOND_GROUP(state, curSecondGroup) {
            state.curSecondGroup = curSecondGroup;
        },
        SET_CUR_TERTIARY_GROUP(state, curTertiaryGroup) {
            state.curTertiaryGroup = curTertiaryGroup;
        }
    },
    actions: {
        __resetStoreState({ state, commit }) {
            commit('SET_CUR_FIRST_GROUP', {});
            commit('SET_CUR_SECOND_GROUP', {});
            commit('SET_CUR_TERTIARY_GROUP', {});
        },
        //获取发布更新时间
        getPubilceTime({ state, commit }) {
            return new Promise(async (resolve, reject) => {
                const res = await publish_updates_detail($store.state.user.merchantDetail.merchantId);
                if (res) {
                    if (res.publishTime) {
                        commit('SET_PUBLISH_TIME', formatAMPM(res.publishTime, 'MM/dd hh:mm AM/PM'));
                    } else {
                        commit('SET_PUBLISH_TIME', '');
                    }
                    resolve();
                } else {
                    reject();
                }
            });
        }
    }
};
