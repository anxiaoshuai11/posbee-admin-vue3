import request from '@/utils/request'

export function point_user(params) {
    return request({
        url: `point/user`,
        method: 'GET',
        params
    })
}

export function get_marketing_activity_list(data) {
    return request({
        url: `merchant/marketing/activity/list`,
        method: 'POST',
        data
    })
}
