/**
 *@author: Jarvan
 *@date: 2023-05-05 13:18:05
 *@description: 菜单(列表)
 *@param:
 */

export function addProps(data, level) {
    // 添加 expand 和 level 属性
    if (!data) return;
    data.forEach((item) => {
        item.expand = true; // 默认展开
        item.level = level; // 设置当前级别
        // 如果有子菜单，递归调用 addProps 添加属性
        if (item.childMenuList && item.childMenuList.length > 0) {
            addProps(item.childMenuList, level + 1);
        }
    });
    return data;
}

import { menu_others_list, menu_list, menu_detail, menu_setting_detail, publish_updates_detail } from '@/api/modules/product';
import { formatAMPM } from '@/utils/time';
import $store from '../index.js';
export default {
    namespaced: true,
    state: {
        actionPopup: {
            menuId: undefined,
            visible: false,
            //添加分组的路径
            pathForm: {
                menu: null,
                firstGroup: null,
                secondGroup: null
            }
        },
        setLunchHourModal: {
            visible: false
        },
        //商家id
        merchantId: null,
        menuType: 1, //1店内菜单 2店内菜单LH 3线上菜单 4线上LH
        //分组列表
        groupsList: [],
        //搜索餐品的分组ID
        activeGroupId: null,
        //与选择餐品关联的menuId
        relatedMenuId: null,
        //菜单详情
        menuDetail: {},
        //菜单支持的点餐渠道
        menuChannels: [],
        //分组支持的点餐渠道
        groupChannels: [],
        //菜单设置详情
        menuSetDetail: {},
        //父级分组名称
        parentGroupName: '',
        //当前分组名称
        activeGroupName: '',
        //是否打开分组搜索
        showSearch: false,
        //搜索分组名
        searchGroupName: '',
        // 菜单发布时间
        publiceTime: '',
        //是否推荐分组 1：普通 2：推荐
        groupType: null,
        //菜单分组Tab列表
        tabList: [],
        //菜单ID（展示分组）
        activeMenuId: null,
        //菜单ID（编辑菜单）
        editMenuId: null,
        //菜单、分组、餐品列表接口中
        listLoading: false,
        //三方外卖plu支持
        thirdPluChannels: false,
        //移动分组ID
        movedGroupId: null
    },
    getters: {},
    mutations: {
        SET_ACTION_POPUP(state, actionPopup) {
            state.actionPopup = actionPopup;
        },
        SET_SET_LUNCH_HOUR_MODAL(state, setLunchHourModal) {
            state.setLunchHourModal = setLunchHourModal;
        },
        SET_MERCHANT_ID(state, merchantId) {
            state.merchantId = merchantId;
        },
        SET_MENU_TYPE(state, menuType) {
            localStorage.setItem('menuType', menuType);
            state.menuType = menuType;
        },
        SET_GROUPS_LIST(state, groupsList) {
            state.groupsList = groupsList;
        },
        SET_ACTIVE_GROUP_ID(state, activeGroupId) {
            state.activeGroupId = activeGroupId;
        },
        SET_RELATED_MENU_ID(state, relatedMenuId) {
            state.relatedMenuId = relatedMenuId;
        },
        SET_MENU_DETAIL(state, menuDetail) {
            state.menuDetail = menuDetail;
        },
        SET_MENU_CHANNELS(state, menuChannels) {
            state.menuChannels = menuChannels;
        },
        SET_GROUP_CHANNELS(state, groupChannels) {
            state.groupChannels = groupChannels;
        },
        SET_MENU_SET_DETAIL(state, menuSetDetail) {
            state.menuSetDetail = menuSetDetail;
        },
        SET_PARENT_GROUP_NAME(state, parentGroupName) {
            state.parentGroupName = parentGroupName;
        },
        SET_ACTIVE_GROUP_NAME(state, activeGroupName) {
            state.activeGroupName = activeGroupName;
        },
        SET_SHOW_SEARCH(state, showSearch) {
            state.showSearch = showSearch;
        },
        SET_SEARCH_GROUP_NAME(state, searchGroupName) {
            state.searchGroupName = searchGroupName;
        },
        SET_PUBLISH_TIME(state, publiceTime) {
            state.publiceTime = publiceTime;
        },
        SET_GROUP_TYPE(state, groupType) {
            state.groupType = groupType;
        },
        SET_TAB_LIST(state, tabList) {
            state.tabList = tabList;
        },
        SET_ACTIVE_MENU_ID(state, activeMenuId) {
            state.activeMenuId = activeMenuId;
        },
        SET_EDIT_MENU_ID(state, editMenuId) {
            state.editMenuId = editMenuId;
        },
        SET_LIST_LOADING(state, listLoading) {
            state.listLoading = listLoading;
        },
        SET_THIRD_PLU(state, thirdPluChannels) {
            state.thirdPluChannels = thirdPluChannels;
        },
        SET_MOVED_GROUP_ID(state, movedGroupId) {
            state.movedGroupId = movedGroupId;
        }
    },
    actions: {
        //获取分组列表
        getGroupsList({ state, commit }) {
            commit('SET_LIST_LOADING', true);
            const params = {
                merchantId: $store.state.user.merchantDetail.merchantId,
                menuType: state.menuType, //1店内菜单 2店内菜单LH 3线上菜单 4线上LH
                name: state.searchGroupName, //分组名称
                mealName: $store.state.mealList.mealKeyword, //餐品名称
                pid: state.activeMenuId
            };
            return new Promise(async (resolve, reject) => {
                const res = await menu_others_list(params);
                if (res) {
                    // const data = addProps(res, 1) || []
                    commit('SET_GROUPS_LIST', res);
                    resolve();
                } else {
                    commit('SET_LIST_LOADING', false);
                    reject();
                }
            });
        },
        //获取菜单分组Tab列表
        getMenuTabList({ state, commit }) {
            return new Promise(async (resolve, reject) => {
                const params = {
                    merchantId: $store.state.user.merchantDetail.merchantId,
                    menuType: state.menuType //1店内菜单 2店内菜单LH 3线上菜单 4线上LH
                };
                const res = await menu_list(params);
                if (res) {
                    commit('SET_TAB_LIST', res);
                    if (!state.activeMenuId) {
                        commit('SET_ACTIVE_MENU_ID', res[0]?.id);
                    }
                    resolve(res);
                } else {
                    commit('SET_LIST_LOADING', false);
                    reject();
                }
            });
        },
        //获取菜单详情
        getMenuDetail({ state, commit }) {
            return new Promise(async (resolve, reject) => {
                const res = await menu_detail(state.activeMenuId);
                if (res) {
                    commit('SET_MENU_DETAIL', res);
                    const channels = res.channelList[2].child.filter((item) => item.isChange).map((item) => item.changeChannelOrderingId);
                    commit('SET_MENU_CHANNELS', channels);

                    resolve();
                } else {
                    reject();
                }
            });
        },
        //获取菜单设置详情
        getMenuSetDetail({ state, commit }) {
            const params = {
                merchantId: $store.state.user.merchantDetail.merchantId,
                type: 1
            };
            return new Promise(async (resolve, reject) => {
                const res = await menu_setting_detail(params);
                if (res) {
                    commit('SET_MENU_SET_DETAIL', res);
                    resolve();
                } else {
                    reject();
                }
            });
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
