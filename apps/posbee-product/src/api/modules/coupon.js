import request from '@/utils/request'

export function get_coupon_list(merchantId) {
    return request({
        url: `coupon/display/list?merchantId=${merchantId}`,
        method: 'POST'
    })
}

export function coupon_valid(data) {
    return request({
        url: `coupon/valid`,
        method: 'POST',
        data
    })
}

export function get_available_coupon_list(params) {
    return request({
        url: `coupon/available/list`,
        method: 'GET',
        params
    })
}
