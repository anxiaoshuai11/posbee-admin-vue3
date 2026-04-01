import request from '@/utils/request'

export function merchant_review(data) {
    return request({
        url: `merchant/review`,
        method: 'POST',
        data
    })
}

export function merchant_review_config_merchant(merchantId) {
    return request({
        url: `merchant/review/config/merchant/${merchantId}`,
        method: 'get'
    })
}

export function online_order_points_bind(data) {
    return request({
        url: `online/order/points/bind`,
        method: 'post',
        data
    })
}
