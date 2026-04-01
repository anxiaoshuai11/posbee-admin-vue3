import request from '@/utils/request'

export function forget_password(data) {
    return request({
        url: `user/password/forget`,
        method: 'POST',
        data
    })
}
