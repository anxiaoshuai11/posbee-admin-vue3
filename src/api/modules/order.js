import request from '../index';

//================================================================ 退款

//获取退款订单列表
export function refund_list(data) {
    return request({
        url: `order/refund/list`,
        method: 'post',
        data
    });
}

// 获取点餐渠道	/ 支付方式
export function get_filte_methods(data) {
    return request({
        url: `third/select/info`,
        method: 'POST',
        data
    });
}

// 三方-撤销退款 -修改标记退款
export function edit_or_cancle_refund(data) {
    return request({
        url: `online/order/refund/update`,
        method: 'POST',
        data
    });
}

//根据退款id 获取积分记录
export function refund_points(params) {
    return request({
        url: `order/refund/point/transaction`,
        method: 'get',
        params
    });
}

//退款
export function order_refund_post(data) {
    return request({
        url: `order/refund`,
        method: 'post',
        data
    });
}

//获取退款信息
export function order_refund_info(params) {
    return request({
        url: `order/refund/info`,
        method: 'get',
        params
    });
}

//更新订单状态(接单 2 -> 取消订单 9)
export function order_status_update(data) {
    return request({
        url: `order/status`,
        method: 'post',
        data
    });
}

//退款列表 退款重试 根据refundId
export function refund_retry(data) {
    return request({
        url: `order/refund/retry`,
        method: 'post',
        data
    });
}

//订单列表 退款重试 根据orderId
export function order_retry_batch(data) {
    return request({
        url: `order/refund/retry/batch`,
        method: 'post',
        data
    });
}

//==================================================================订单 列表、基础设置

//获取订单列表
export function order_list(data) {
    return request({
        url: `order/list`,
        method: 'post',
        data
    });
}

//导出订单列表
export function export_order_list(params) {
    return request({
        url: `order/export/list`,
        method: 'get',
        params,
        responseType: 'blob'
    });
}

//获取订单详情
export function order_list_detail(params, headers = {}) {
    return request({
        url: 'order/info',
        method: 'get',
        params,
        headers
    });
}

//获取线下订单列表
export function offline_order_list(data) {
    return request({
        url: `offline/order/list`,
        method: 'post',
        data
    });
}

//获取线下订单分单列表
export function offline_order_split_list(params) {
    return request({
        url: `offline/order/split/list`,
        method: 'get',
        params
    });
}

//【成员管理】成员列表(服务生)
export function account_employee_list(params) {
    return request({
        url: `merchant/account/employee/list`,
        method: 'get',
        params
    });
}

//导出线下订单列表
export function offline_order_export(data) {
    return request({
        url: `offline/order/export`,
        method: 'post',
        data,
        responseType: 'blob'
    });
}

//根据店铺id和订单id获取订单详情，查分单详情，多传customerId
export function offline_order_detail(params) {
    return request({
        url: 'offline/order/detail',
        method: 'get',
        params
    });
}

//获取订单基础设置
export function order_base_get(params) {
    return request({
        url: 'order/setting/base',
        method: 'get',
        params
    });
}

//保存订单基础设置
export function order_base_post(data) {
    return request({
        url: `order/setting/base`,
        method: 'post',
        data
    });
}

// =============================================== 线上点餐设置

//保存线上点餐-基础设置
export function order_online_base_post(data) {
    return request({
        url: `online/setting/base`,
        method: 'post',
        data
    });
}

//获取online 线上点餐-基础设置
export function online_setting_get(params) {
    return request({
        url: 'online/setting',
        method: 'get',
        params
    });
}

//获取在线点餐设置
export function online_setting_order_get(params) {
    return request({
        url: 'online/setting/order',
        method: 'get',
        params
    });
}

//保存在线点餐设置
export function online_setting_order_enable(data) {
    return request({
        url: 'online/setting/order/enable',
        method: 'post',
        data
    });
}
// ================================================ SMS信息设置

//获取短信文案、 开关状态

// 更新订单成功时发送短信文案
export function online_sms_content(data) {
    return request({
        url: `online/setting/success/sms/content`,
        method: 'post',
        data
    });
}

// 更新自提/车道自提订单就绪时发送短信文案
export function pickup_sms_content(data) {
    return request({
        url: `online/setting/pickup/sms/content`,
        method: 'post',
        data
    });
}

// 更新订单成功时发送短信状态
export function online_sms_enable(merchantId) {
    return request({
        url: `online/setting/success/sms/enable/${merchantId}`,
        method: 'post'
    });
}

// 更新自提/车道自提订单就绪时发送短信状态
export function pickup_sms_enable(merchantId) {
    return request({
        url: `online/setting/pickup/sms/enable/${merchantId}`,
        method: 'post'
    });
}

// ============================================外卖

// 查询外送设置
export function delivery_get(params) {
    return request({
        url: `online/setting/delivery`,
        method: 'get',
        params
    });
}

// 保存外送设置
export function delivery_post(data) {
    return request({
        url: `online/setting/delivery`,
        method: 'post',
        data
    });
}

// 删除外卖范围
export function delete_delivery_option(data) {
    return request({
        url: `online/setting/delivery/delivery/option`,
        method: 'post',
        data
    });
}

// 更新外卖范围选项  单个id更新
export function update_single_delivery_option(data) {
    return request({
        url: `online/setting/delivery/option`,
        method: 'post',
        data
    });
}
//获取在线点餐多语言快捷备注[在线点餐]
export function quick_tabs_online_list(data) {
    return request({
        url: `quick/tabs/online/list`,
        method: 'post',
        data
    });
}
//获取订单取消原因列表
export function order_cancel_reason_list(merchantId) {
    return request({
        url: `order/online/order/cancel/reason/list?merchantId=${merchantId}`,
        method: 'post'
    });
}
//获取订单取消原因详情
export function order_cancel_reason_detail(orderId) {
    return request({
        url: `order/online/order/cancel/reason/detail?orderId=${orderId}`,
        method: 'post'
    });
}

// 获取三方平台设置列表
export function get_merchant_third_party_channel(params) {
    return request({
        url: `third/channel/info`,
        method: 'GET',
        params
    });
}

// 三方外卖平台设置~开关店
export function third_setting(data) {
    return request({
        url: `third/store/status`,
        method: 'PUT',
        data
    });
}

// 更新菜单
export function push_meal(params) {
    return request({
        url: `third/meal/push`,
        method: 'GET',
        params
    });
}

// 标记退款
export function mark_refund(data) {
    return request({
        url: `third/order/refund`,
        method: 'PUT',
        data
    });
}
//POS端退款
export function order_online_order_pos_refund(data) {
    return request({
        url: `order/online/order/pos/refund`,
        method: 'POST',
        data
    });
}

// 保存三方外卖平台设置
export function third_setting_cancel(data) {
    return request({
        url: `third/order/setting`,
        method: 'POST',
        data
    });
}

// 查询三方外卖平台设置
export function get_third_setting_cancel(params) {
    return request({
        url: `third/order/setting`,
        method: 'GET',
        params
    });
}

// 根据userId获取订单列表
export function userId_order_list(params) {
    return request({
        url: 'order/user/list',
        method: 'GET',
        params
    });
}
