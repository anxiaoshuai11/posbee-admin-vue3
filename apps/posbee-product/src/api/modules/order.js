import request from '@/utils/request'

export function get_order(data) {
    return request({
        url: 'order/list',
        method: 'POST',
        data
    })
}

export function get_order_list(params) {
    return request({
        url: 'order/user/list',
        method: 'GET',
        params
    })
}

export function get_order_detail(params) {
    return request({
        url: 'order/info',
        method: 'GET',
        params
    })
}

export function get_order_sn_info(params) {
    return request({
        url: 'order/sn/info/',
        method: 'GET',
        params
    })
}

export function get_point_list(data) {
    return request({
        url: 'point/user/list',
        method: 'POST',
        data
    })
}

export function get_reservation_list(params) {
    return request({
        url: 'reservation/user/list',
        method: 'GET',
        params
    })
}

export function get_reservation_detail(params) {
    return request({
        url: 'reservation/online/detail',
        method: 'GET',
        params
    })
}

export function reservation_cancel(tId) {
    return request({
        url: `reservation/customer/cancel/${tId}`,
        method: 'PUT'
    })
}

export function get_wait_list(params) {
    return request({
        url: 'wait/user/list',
        method: 'GET',
        params
    })
}

export function get_wait_reservation_list(params) {
    return request({
        url: 'wait/reservation/user/page',
        method: 'GET',
        params
    })
}

export function get_wait_detail(tid) {
    return request({
        url: `wait/${tid}`,
        method: 'GET'
    })
}

export function wait_cancel(tid) {
    return request({
        url: `wait/cancel?tId=${tid}`,
        method: 'DELETE'
    })
}

export const get_order_setting = (params) => {
    return request({
        url: 'online/setting',
        method: 'GET',
        params
    })
}

export const getIntegralRule = (merchantId) => {
    return request({
        url: `point/setting/?merchantId=${merchantId}`,
        method: 'GET'
    })
}

export function online_checkout(data) {
    return request({
        url: 'online/checkout',
        method: 'POST',
        data
    })
}

export function online_pay(data) {
    return request({
        url: 'online/pay',
        method: 'POST',
        data,
        showToast: false
    })
}

export function online_pay_after(data) {
    return request({
        url: 'online/pay/after',
        method: 'POST',
        data,
        showToast: false
    })
}

export const orderSettingBase = (params) => {
    return request({
        url: 'order/setting/base',
        method: 'GET',
        params
    })
}

/**
 * 查询外送设置
 */
export const onlineSettingDelivery = (merchantId) => {
    return request({
        url: 'online/setting/delivery',
        method: 'GET',
        params: {
            merchantId
        }
    })
}

export const paymentSettingChannel = (merchantId) => {
    return request({
        url: 'payment/setting/channel',
        method: 'GET',
        params: {
            merchantId
        }
    })
}

export function order_verify_card(merchantId, data) {
    return request({
        url: `order/verify/card/${merchantId}`,
        method: 'POST',
        data
    })
}

export function order_cancel_reason_detail(orderId) {
    return request({
        url: `order/online/order/cancel/reason/detail?orderId=${orderId}`,
        method: 'POST',
        showToast: false
    })
}

export function get_product(mid, params) {
    return request({
        url: `aggregation/product/index/${mid}`,
        method: 'GET',
        params
    })
}

export function get_waitList_detail(params) {
    return request({
        url: `merchant/waitlist/detail`,
        method: 'GET',
        params
    })
}

export function get_user_list(params) {
    return request({
        url: `wait/user/list`,
        method: 'GET',
        params
    })
}

export function get_current_num(params) {
    return request({
        url: `wait/user/current/num`,
        method: 'GET',
        params
    })
}

export function getTableMsg(params) {
    return request({
        url: `table/select`,
        method: 'GET',
        params
    })
}

export function getQrList(params) {
    return request({
        url: 'online/list/qr/device',
        method: 'GET',
        params
    })
}

export function getQrStatus(params) {
    return request({
        url: 'online/qr/check/status',
        method: 'GET',
        params
    })
}

export function getDeviceOrder(params) {
    return request({
        url: 'online/list/qr/device',
        method: 'GET',
        params
    })
}

export function getOnlineAvailableList(data) {
    return request({
        url: 'meal/ptm/menu/oo',
        method: 'POST',
        data
    })
}

export function getBuyOneGetOneList(data) {
    return request({
        url: 'merchant/marketing/meal/bogo/menu/oo',
        method: 'POST',
        data
    })
}

export function getHappyHourConfig(data) {
    return request({
        url: 'merchant/marketing/happy/hour/setting/current/get',
        method: 'POST',
        data
    })
}

export function getFullAmountGiftList(data) {
    return request({
        url: 'merchant/marketing/spend/reward/meal/list',
        method: 'POST',
        data
    })
}

export function offline_order_detail(params) {
    return request({
        url: 'offline/order/detail',
        method: 'GET',
        params,
        showToast: false
    })
}
