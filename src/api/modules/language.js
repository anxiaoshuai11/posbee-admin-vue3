import request from '../index'


/*============================多语言管理====================================*/

// 管理语言  --创建商家语言
export function language_create(data) {
    return request({
        url: `language/create`,
        method: 'post',
        data,
    })
}

// 管理语言  --修改商家语言
export function language_update(data) {
    return request({
        url: `language/update`,
        method: 'put',
        data,
    })
}

// 管理语言  --获取商家语言列表  (表头 也是管理语言弹框)
export function language_list(merchantId) {
    return request({
        url: `language/list/${merchantId}`,
        method: 'post',
    })
}

// 管理语言  --删除商家语言
export function language_remove(data) {
    return request({
        url: `language/remove`,
        method: 'delete',
        data
    })
}

// 管理语言  --排序商家语言
export function language_sort(data) {
    return request({
        url: `language/sort`,
        method: 'post',
        data
    })
}

// 创建多语言  单元格
export function langue_cell_create(data) {
    return request({
        url: `language/detail/create`,
        method: 'post',
        data
    })
}

// 获取 菜单/菜单列表
export function language_menu_list(data) {
    return request({
        url: `language/menu/page`,
        method: 'post',
        data
    })
}

// 获取菜单/菜单列表
export function language_meal_list(data) {
    return request({
        url: `language/meal/page`,
        method: 'post',
        data
    })
}

//导入多语言/language/detail/import/{merchantId}
export function language_import(merchantId, data) {
    return request({
        url: `language/detail/import/${merchantId}`,
        method: 'post',
        data
    })
}
//多语言导出/language/detail/export/{merchantId}
export function language_export(merchantId) {
    return request({
        url: `language/detail/export/${merchantId}`,
        method: 'get',
        responseType: 'blob'
    })
}

