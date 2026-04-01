import request from '../index';

const modules = 'product/ayce';

/**
 * 获取AYCE配置
 * 接口文档：https://s.apifox.cn/4ccc52aa-9597-4361-84f3-b2452f24d42a/api-402339144
 * @param {Object} params - 请求参数
 * @param {number} params.merchantId - 商户ID (必填)
 * @returns {Promise}
 */
export function get_ayce_config(params) {
    return request({
        url: `${modules}/config`,
        method: 'get',
        params
    });
}

/**
 * 保存AYCE总开关
 * 接口文档：https://s.apifox.cn/4ccc52aa-9597-4361-84f3-b2452f24d42a/api-402339146
 * @param {Object} data - 请求参数
 * @param {boolean} data.enabled - 是否启用
 * @param {number} data.merchantId - 商户ID (必填)
 * @returns {Promise}
 */
export function save_ayce_enable(data) {
    return request({
        url: `${modules}/config/enable`,
        method: 'post',
        data
    });
}

/**
 * 保存菜单授权
 * 接口文档：https://s.apifox.cn/4ccc52aa-9597-4361-84f3-b2452f24d42a/api-402339147
 * @param {Object} data - 请求参数
 * @param {boolean} data.enabled - 是否启用
 * @param {Array<string>} data.menuIds - 授权菜单ID列表
 * @param {number} data.merchantId - 商户ID (必填)
 * @returns {Promise}
 */
export function save_menu_auth(data) {
    return request({
        url: `${modules}/config/menu_auth`,
        method: 'post',
        data
    });
}

/**
 * 保存时长限制
 * 接口文档：https://s.apifox.cn/4ccc52aa-9597-4361-84f3-b2452f24d42a/api-402339149
 * @param {Object} data - 请求参数
 * @param {number} data.durationMinutes - 点餐时长(分钟)
 * @param {boolean} data.enabled - 是否启用
 * @param {number} data.merchantId - 商户ID (必填)
 * @param {number} data.remindMinutes - 提醒时长(分钟)
 * @returns {Promise}
 */
export function save_time_limit(data) {
    return request({
        url: `${modules}/config/time_limit`,
        method: 'post',
        data
    });
}

/**
 * 保存订单限购
 * 接口文档：https://s.apifox.cn/4ccc52aa-9597-4361-84f3-b2452f24d42a/api-402198129
 * @param {Object} data - 请求参数
 * @param {boolean} data.enabled - 是否启用订单限购
 * @param {Array<Object>} data.itemLimits - 部分餐品限购规则（可选）
 * @param {number} data.itemLimits[].limit - 限购份数（可选）
 * @param {string} data.itemLimits[].mode - 限制模式：'table'=按桌限制, 'person'=按人数限制（可选）
 * @param {string} data.itemLimits[].scope - 限制范围：'item'=按菜品限购, 'group'=按分组限购（可选）
 * @param {string} data.itemLimits[].scopeId - 范围对象ID：当scope='group'时传groupId，当scope='item'时传mealId（可选）
 * @param {number} data.merchantId - 商户ID（可选）
 * @param {string} data.totalLimitMode - 总份数限制模式：'none'=不限制, 'table'=按桌限制, 'person'=按人数限制（可选）
 * @param {number} data.totalLimitValue - 总份数限制值（可选）
 * @param {number} data.version - 版本号（可选）
 * @returns {Promise}
 */
export function save_order_limit(data) {
    return request({
        url: `${modules}/config/order_limit`,
        method: 'post',
        data
    });
}

/**
 * 保存购物车提交限制
 * 接口文档：https://s.apifox.cn/4ccc52aa-9597-4361-84f3-b2452f24d42a/api-402339145
 * @param {Object} data - 请求参数
 * @param {boolean} data.enabled - 是否启用
 * @param {number} data.merchantId - 商户ID (必填)
 * @param {number} data.mode - 限制模式 1=table(按桌限制), 2=person(按人数限制)
 * @param {number} data.totalOnceLimitType - 单次提交限制类型 1=all(全部菜品限制), 2=excludeOrderLimited(不限制), 3=partial(部分限制)
 * @param {number} data.totalOnceLimitValue - 单次提交限制值
 * @param {number} data.submitIntervalMinutes - 提交间隔(分钟)，0为不限制，大于0设置限制规则
 * @param {number} data.submitTotalTimes - 提交总次数限制（可选）
 * @param {Array<Object>} data.partialLimits - 部分餐品限购规则（可选）
 * @param {number} data.version - 版本号（可选）
 * @returns {Promise}
 */
export function save_cart_limit(data) {
    return request({
        url: `${modules}/config/cart_limit`,
        method: 'post',
        data
    });
}
