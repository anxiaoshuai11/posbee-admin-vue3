import request from '@/utils/request'

export function cart_check(data) {
    return request({
        url: `meal/product/meal/checkout`,
        method: 'POST',
        data
    })
}

export function cart_add(data) {
    return request({
        url: 'user/online/cart',
        method: 'POST',
        data
    })
}

export function cart_get(params) {
    return request({
        url: 'user/online/cart',
        method: 'GET',
        params
    })
}

export const getPickType = (merchantId) => {
    return request({
        url: `/language/detail/ding/style/${merchantId}`,
        method: 'POST'
    })
}

export const examineCart = (data) => {
    return request({
        url: 'online/checkout',
        method: 'POST',
        data
    })
}
