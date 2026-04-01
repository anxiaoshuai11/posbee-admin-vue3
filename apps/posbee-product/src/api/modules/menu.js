import request from '@/utils/request'

export function get_first_menu_list(data) {
    return request({
        url: 'menu/online/menu/list',
        method: 'POST',
        data
    })
}

export function get_second_menu_list(data) {
    return request({
        url: 'menu/online/next/menu/list',
        method: 'POST',
        data
    })
}

export function get_first_preview_menu_list(data) {
    return request({
        url: 'menu/preview/menu/list',
        method: 'POST',
        data
    })
}

/**
 * 获取菜单设置详情
 */
export function get_menu_setting_detail(data) {
    return request({
        url: 'menu/setting/detail',
        method: 'POST',
        data
    })
}

export function get_menu_list(params) {
    return request({
        url: `/menu/dual/pricing/${params.merchantId}`,
        method: 'GET',
        params
    })
}
