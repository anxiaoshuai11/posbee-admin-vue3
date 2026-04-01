import request from '@/utils/request'

export function get_meal_list(data) {
    return request({
        url: 'meal/online/menu/meal/list',
        method: 'POST',
        data
    })
}

export function get_meal_preview_list(data) {
    return request({
        url: 'meal/preview/menu/meal/list',
        method: 'POST',
        data
    })
}

export function meal_search(data) {
    return request({
        url: 'meal/online/meal/list',
        method: 'POST',
        data
    })
}

export function meal_preview_search(data) {
    return request({
        url: 'meal/preview/meal/list',
        method: 'POST',
        data
    })
}

export function get_meal_detail(data) {
    return request({
        url: 'meal/online/meal/detail',
        method: 'POST',
        data
    })
}

export function get_preview_meal_detail(data) {
    return request({
        url: 'meal/preview/meal/detail',
        method: 'POST',
        data
    })
}

/**
 * 获取快捷备注
 */
export const quickTabsList = (data) => {
    return request({
        url: 'quick/tabs/online/list',
        method: 'POST',
        data
    })
}

export const getRecommendMeal = (data) => {
    return request({
        url: 'upsell/menu/list',
        method: 'POST',
        data
    })
}

export const getRecommendMealSwitch = (params) => {
    return request({
        url: 'upsell/setting/merchant',
        method: 'get',
        params
    })
}
