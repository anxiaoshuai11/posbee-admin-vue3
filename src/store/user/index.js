import { get_visit_time_list, batch_send, get_account_detail } from '@/api/modules/user';
import { get_customer_list } from '@/api/modules/customer';
import { get_pin_value, get_role_list } from '@/api/modules/employee';
import { get_dict } from '@/api/modules/common';
export default {
    namespaced: true,
    state: {
        userInfo: {},
        // 当前所在组织
        currentOrganization: {},
        organizationList: [],
        otherMerchantList: [],
        // 短信的用量
        sendSmsNum: 0,
        // 静默登录
        visitToken: null,
        // 访问时间
        visitTimeObj: {},
        // 所有的顾客，用于多选群发消息
        allCustomerObj: {},
        // 门店详情
        merchantDetail: {},
        // 第一语言
        firstLanguageName: '',
        // 功能开关权限
        switchPermission: {},
        //客户导入失败的数据
        infoData: {
            visible: false,
            failedData: []
        },
        // 保存当前路由
        preRoute: '',
        //编辑选中员工
        selectUser: {},
        //获取pin值
        pinValue: 4,
        roleList: [],
        permissionList: [],
        frontManagerPermissionList: [],
        merchantManagePermissionList: []
    },
    getters: {
        merchantName(state) {
            const obj = state.organizationList
                .find((org) => org.merchantList.some((item) => item.merchantId === state.userInfo.merchantId))
                ?.merchantList.find((item) => item.merchantId === state.userInfo.merchantId);
            return obj ? obj.merchantName : '';
        },
        //判断是否是员工账号
        isEmployee(state) {
            if (state.visitToken || state.organizationList?.length) {
                return false;
            } else if (state.organizationList.length === 0 && state.otherMerchantList.length === 0) {
                return false;
            } else {
                return true;
            }
        }
    },
    mutations: {
        UPDATE_PREROUTE(state, route) {
            state.preRoute = route;
        },
        UPDATE_USERINFO(state, userInfo) {
            if (Object.keys(userInfo || {}).length === 0) {
                state.userInfo = {};
            } else {
                state.userInfo = { ...state.userInfo, ...userInfo };
            }
        },
        SET_IMPORTFAILED_MODAL(state, infoData) {
            state.infoData = infoData;
        },
        UPDATE_CURRENT_ORGANIZATION(state, currentOrganization) {
            state.currentOrganization = currentOrganization;
        },
        UPDATE_ORGANIZATION_LIST(state, organizationList) {
            state.organizationList = organizationList;
        },
        UPDATE_OHTER_MERCHANT_LIST(state, otherMerchant) {
            state.otherMerchantList = otherMerchant;
        },
        UPDATE_VIRTUALMOBILE(state, virtualMobile) {
            state.userInfo.virtualMobile = virtualMobile;
        },
        UPDATE_SENDSMSNUM(state, sendSmsNum) {
            state.sendSmsNum = sendSmsNum;
        },
        UPDATE_VISIT_TOKEN(state, visitToken) {
            state.visitToken = visitToken;
        },
        UPDATA_VISITTIME_LIST(state, visitTimeObj) {
            state.visitTimeObj = visitTimeObj;
        },
        UPDATE_ALL_CUSTOMER_OBJ(state, allCustomerObj) {
            state.allCustomerObj = allCustomerObj;
        },
        SET_MERCHANT_DETAIL(state, merchantDetail) {
            state.merchantDetail = merchantDetail;
        },
        SET_FIRST_LANGUAGE_NAME(state, firstLanguageName) {
            state.firstLanguageName = firstLanguageName;
        },
        SET_SWITCH_PERMISSION(state, switchPermission) {
            state.switchPermission = switchPermission;
        },
        SET_SELECT_USER(state, selectUser) {
            state.selectUser = selectUser;
        },
        SET_PIN_VALUE(state, pinValue) {
            state.pinValue = pinValue;
        },
        SET_ROLE_LIST(state, roleList) {
            state.roleList = roleList;
        },
        SET_PERMISSION_LIST(state, permissionList) {
            state.permissionList = permissionList;
        },
        SET_FRONT_MANAGER_PERMISSION_LIST(state, frontManagerPermissionList) {
            state.frontManagerPermissionList = frontManagerPermissionList;
        },
        SET_MERCHANT_MANAGE_PERMISSION_LIST(state, merchantManagePermissionList) {
            state.merchantManagePermissionList = merchantManagePermissionList;
        }
    },
    actions: {
        __resetStoreState({ commit }) {
            commit('UPDATE_USERINFO', {});
            commit('UPDATE_ORGANIZATION_LIST', []);
            commit('UPDATE_SENDSMSNUM', 0);
            commit('UPDATA_VISITTIME_LIST', null);
            commit('SET_MERCHANT_DETAIL', {});
        },
        // 静默登录
        silentLogin({ commit }, info) {
            return new Promise((resolve) => {
                commit('UPDATE_USERINFO', info);
                // 短信用量
                commit('UPDATE_SENDSMSNUM', info.sendSmsNum);
                if (info.merchantId) {
                    commit('UPDATE_USERINFO', { merchantId: info.merchantId });
                }
                commit('UPDATE_VIRTUALMOBILE', info.businessMobile);
                // 保存店铺详情
                commit('SET_MERCHANT_DETAIL', info);
                resolve();
            });
        },
        // 获取visits time
        getVisitTimeList({ commit }, params) {
            return new Promise(async (resolve, reject) => {
                const res = await get_visit_time_list(params);
                if (res) {
                    commit('UPDATA_VISITTIME_LIST', res);
                    resolve();
                } else {
                    reject();
                }
            });
        },
        // 获取所有的Customer
        getAllCustomer({ commit }, params) {
            return new Promise(async (resolve, reject) => {
                const res = await get_customer_list(params);
                if (res) {
                    commit('UPDATE_ALL_CUSTOMER_OBJ', res);
                    resolve();
                } else {
                    reject();
                }
            });
        },
        // 批量发送短信
        batchSend({ commit }, params) {
            return new Promise((resolve, reject) => {
                batch_send(params).then(
                    () => {
                        resolve();
                    },
                    () => {
                        reject();
                    }
                );
            });
        },
        //获取当前账号的信息
        getAccountDetail({ commit }) {
            return new Promise(async (resolve, reject) => {
                get_account_detail().then(
                    (res) => {
                        commit('UPDATE_USERINFO', res);
                        resolve();
                    },
                    () => {
                        reject();
                    }
                );
            });
        },
        //获取pin值
        getPinValue({ state, commit }) {
            return new Promise(async (resolve, reject) => {
                get_pin_value({
                    merchantId: state.userInfo.merchantId
                }).then((res) => {
                    commit('SET_PIN_VALUE', res.pinCodeLength);
                    resolve(res);
                });
            });
        },
        getRoleList({ state, commit }) {
            return new Promise(async (resolve, reject) => {
                get_role_list({
                    merchantId: state.userInfo.merchantId,
                    showOwner: 1
                }).then((res) => {
                    commit('SET_ROLE_LIST', res);
                    resolve(res);
                });
            });
        },
        getPermissionList({ state, commit }, code) {
            return new Promise(async (resolve, reject) => {
                get_dict({
                    code
                }).then((res) => {
                    if (code === 'MERCHANT_POWER') {
                        commit('SET_PERMISSION_LIST', res.codeValue);
                    } else if (code === 'MANAGE_APP_POWER') {
                        commit('SET_FRONT_MANAGER_PERMISSION_LIST', res.codeValue);
                    } else if (code === 'MERCHANT_MANAGE_POWER') {
                        commit('SET_MERCHANT_MANAGE_PERMISSION_LIST', res.codeValue);
                    }
                    resolve(res.codeValue);
                });
            });
        }
    }
};
