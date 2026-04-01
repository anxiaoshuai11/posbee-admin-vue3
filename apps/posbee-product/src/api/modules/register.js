import request from '@/utils/request'

export function user_register(data) {
    return request({
        url: `user/reg`,
        method: 'POST',
        data
    })
}
