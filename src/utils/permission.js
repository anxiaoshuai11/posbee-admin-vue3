// 权限控制 ---- 提示
import $store from '@/store/index';
import Vue from 'vue';
import i18n from '@/libs/i18n';
import { get_account_role } from '@/api/modules/employee';

export function permissionIntercept(routeName) {
    const { switchPermission } = $store.state.user;
    let isLimit = false;
    const flag = switchPermission.onlineOrdering || switchPermission.posEnable || switchPermission.kioskEnable || switchPermission.thirdParty;
    if (routeName.includes('wait')) {
        if (switchPermission.waitList === 0) isLimit = true;
    } else if (routeName.includes('pre')) {
        if (switchPermission.reservation === 0) isLimit = true;
    } else if (routeName.includes('product')) {
        //菜单
        if (!flag) isLimit = true;
    } else if (routeName.includes('order')) {
        //订单
        if (!flag) isLimit = true;
    }
    if (isLimit) {
        this.$message.error(this.$t('unopenTips'));
    }
    return isLimit;
}

/**
 * 检查用户是否有某个模块的权限（商家后台权限）
 * @param {string} resource - 权限资源值，如 'MENU', 'ORDER', 'MARKETING' 等
 * @returns {Promise<boolean>} - 返回是否有权限的 Promise
 */
export async function checkPermission(resource) {
    // 如果没有传入 resource，默认返回 true（不限制）
    if (!resource) {
        return true;
    }

    const { userInfo, merchantManagePermissionList, merchantDetail } = $store.state.user;
    // 由于目前登陆没有返回accountId，所以这里使用userId（商家详情的accountId默认会返回1 总店的accountId）
    const accountId = userInfo?.userId;
    const merchantId = userInfo?.merchantId;
    console.log(accountId, merchantId, 'accountId, merchantId');

    // 如果没有 accountId 或 merchantId，返回 false
    if (!accountId || !merchantId) {
        return false;
    }

    console.log(merchantManagePermissionList, 'merchantManagePermissionList');

    // 如果没有权限字典列表，返回 false（需要先加载权限字典）
    if (!merchantManagePermissionList || merchantManagePermissionList.length === 0) {
        return false;
    }

    try {
        // 每次调用接口获取当前用户的最新角色权限
        const res = await get_account_role({
            accountId,
            merchantId
        });

        if (!res || !res.rule) {
            return false;
        }

        // 解析 rule 字段（JSON 字符串）
        const rolePermissions = JSON.parse(res.rule);

        // 检查是否有该 resource 的权限（商家后台权限）
        // 从 rolePermissions 中查找是否有 show=true 且 value 匹配的权限
        const hasPermission = rolePermissions.some((permission) => {
            // 检查是否是商家后台权限（MERCHANT_MANAGE_POWER）
            const isMerchantManagePermission = merchantManagePermissionList.some((item) => item.value === permission.value);

            // 如果是商家后台权限，且 value 匹配，且 show 为 true
            return isMerchantManagePermission && permission.value === resource && permission.show === true;
        });

        return hasPermission;
    } catch (error) {
        console.error('获取或解析角色权限失败:', error);
        return false;
    }
}

/**
 * 检查权限并显示 Toast 提示
 * @param {string} resource - 权限资源值
 * @param {Function|string} callbackOrMessage - 有权限时的回调函数，或自定义提示文案
 * @param {Function|string} messageOrCallback - 自定义提示文案，或有权限时的回调函数
 * @returns {Promise<boolean>} - 返回是否有权限的 Promise
 */
export async function checkPermissionWithToast(resource, callbackOrMessage, messageOrCallback) {
    const hasPermission = await checkPermission(resource);

    if (!hasPermission) {
        // 确定提示文案：优先使用第三个参数，其次第二个参数（如果是字符串），最后使用默认值
        let message = i18n.t('currentNoPermission');
        let callback = null;

        // 判断参数类型
        if (typeof callbackOrMessage === 'string') {
            // 第二个参数是字符串，作为提示文案
            message = callbackOrMessage;
            // 第三个参数是回调函数
            if (typeof messageOrCallback === 'function') {
                callback = messageOrCallback;
            }
        } else if (typeof callbackOrMessage === 'function') {
            // 第二个参数是回调函数
            callback = callbackOrMessage;
            // 第三个参数是提示文案
            if (typeof messageOrCallback === 'string') {
                message = messageOrCallback;
            }
        }

        // 显示 Toast 提示
        Vue.prototype.$message.error(message);
        return false;
    }

    // 如果有权限，确定回调函数
    let callback = null;
    if (typeof callbackOrMessage === 'function') {
        callback = callbackOrMessage;
    } else if (typeof messageOrCallback === 'function') {
        callback = messageOrCallback;
    }

    // 如果有权限且提供了回调函数，执行回调
    if (callback) {
        callback();
    }

    return true;
}
