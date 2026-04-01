import request from '@/utils/request'

export function get_address_list() {
    return request({
        url: `user/address/list`,
        method: 'POST'
    })
}

export function address_create(data) {
    return request({
        url: 'user/address/create',
        method: 'POST',
        data
    })
}

export function address_update(data) {
    return request({
        url: 'user/address/update',
        method: 'PUT',
        data
    })
}

export function address_remove(id) {
    return request({
        url: `user/address/remove/${id}`,
        method: 'DELETE'
    })
}

export function get_address_detail(id) {
    return request({
        url: `user/address/detail/${id}`,
        method: 'POST'
    })
}

export const searchAddres = (query) => {
    return request({
        baseUrl: 'https://maps.googleapis.com/maps/api',
        url: '/place/queryautocomplete/xml?&key=AIzaSyDUeQ5qx5kojkQaHv6TtBV3fPwzEc98tro&input=' + query,
        method: 'GET'
    })
}

/**
 * 校验外卖地址距离
 */
export const onlineOrderDistanceCheck = ({ merchantId, userAddr }) => {
    return request({
        url: `online/order/distance/check?merchantId=${merchantId}&userAddr=${userAddr}`,
        method: 'POST'
    })
}

export function distance_check_detail(data) {
    return request({
        url: `online/order/distance/check/detail?merchantId=${data.merchantId}&userAddr=${data.userAddr}`,
        method: 'POST'
    })
}
