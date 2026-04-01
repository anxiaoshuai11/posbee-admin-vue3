import request from '@/utils/request'

export function check_apple_pay_merchant(params) {
    return request({
        url: `apple/create/session`,
        method: 'GET',
        params
    })
}

export function apple_auth(data) {
    return request({
        url: `apple/auth`,
        method: 'POST',
        data
    })
}
