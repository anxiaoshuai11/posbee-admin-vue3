import request from '@/utils/request'

export function get_merchant_detail(params) {
    return request({
        url: 'merchant/reservation/detail',
        method: 'GET',
        params
    })
}

export function reservation_mobile_code(params) {
    return request({
        url: 'reservation/ver/sms',
        method: 'GET',
        params
    })
}

export function online_apply(data) {
    return request({
        url: 'reservation/online/apply',
        method: 'POST',
        data
    })
}

export function online_detail(params) {
    return request({
        url: 'reservation/online/detail',
        method: 'GET',
        params
    })
}

export function reservation_available(params) {
    return request({
        url: 'merchant/reservation/business/available',
        method: 'GET',
        params
    })
}

export function reservationCustomerCancel(tId) {
    return request({
        url: `reservation/customer/cancel/${tId}`,
        method: 'PUT'
    })
}

export const waitCancel = (tId) => {
    return request({
        url: `wait/cancel/?tId=${tId}`,
        method: 'DELETE'
    })
}
