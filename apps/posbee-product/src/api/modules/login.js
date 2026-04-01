import request from '@/utils/request'

export function user_login(data) {
    return request({
        url: `user/login`,
        method: 'POST',
        data
    })
}

export function get_user_detail(mid) {
    return request({
        url: `user/mid/detail?mid=${mid}`,
        method: 'POST'
    })
}

export function sms_login(data) {
    return request({
        url: 'user/sms/login',
        method: 'POST',
        data
    })
}
