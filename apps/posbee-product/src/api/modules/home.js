import request from '@/utils/request'

export function get_merchant_id(mid) {
    return request({
        url: `merchant/detail/${mid}`,
        method: 'GET'
    })
}

export function get_online_setting(params) {
    return request({
        url: 'online/setting/order/info',
        method: 'GET',
        params
    })
}

export function update_ding_style(data) {
    return request({
        url: 'user/last/ding/style/update',
        method: 'PUT',
        data
    })
}

export function merchant_function(merchantId) {
    return request({
        url: `merchant/function/${merchantId}`,
        method: 'POST'
    })
}
