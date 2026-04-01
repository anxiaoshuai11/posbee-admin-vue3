import request from '@/utils/request'

/**
 * 修改用户信息
 */
export const userUpdateDetail = (data) => {
    return request({
        url: 'user/update/detail',
        method: 'POST',
        data
    })
}

export function verify_old_email(data) {
    return request({
        url: `user/old/email/verify`,
        method: 'POST',
        data
    })
}

export function update_new_email(data) {
    return request({
        url: `user/email/update`,
        method: 'POST',
        data
    })
}

export function update_user_info(data) {
    return request({
        url: `user/replenish`,
        method: 'POST',
        data
    })
}

export function update_password(data) {
    return request({
        url: `user/password/reset`,
        method: 'POST',
        data
    })
}

/**
 * 修改邮箱
 */
export const userEmailBind = (data) => {
    return request({
        url: `user/email/bind`,
        method: 'POST',
        data
    })
}

/**
 * 更新用户头像
 */
export const userHeadimgUpdate = (data) => {
    return request({
        url: 'user/headimg/update',
        method: 'POST',
        data
    })
}
