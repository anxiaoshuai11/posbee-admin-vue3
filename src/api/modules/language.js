import request from '../index';

/*============================多语言管理====================================*/

// 管理语言  --创建商家语言
export function language_create(data) {
    return request({
        url: `language/create/${data.merchantId}`,
        method: 'post',
        data: data.list
    });
}

// 获取商家语言列表  发布过后的
export function language_online_list(merchantId) {
    return request({
        url: `language/online/list/${merchantId}`,
        method: 'post'
    });
}

// 管理语言  --获取商家语言列表  (表头 也是管理语言弹框) 未发布的
export function language_list(merchantId) {
    return request({
        url: `language/list/${merchantId}`,
        method: 'post'
    });
}

// 第一语言详情
export function get_first_language_detail(params) {
    return request({
        url: 'language/merchant/first',
        method: 'get',
        params
    });
}

// 管理语言  --删除商家语言
export function language_remove(data) {
    return request({
        url: `language/remove`,
        method: 'delete',
        data
    });
}

// 创建多语言  单元格
export function langue_cell_create(data) {
    return request({
        url: `language/detail/create`,
        method: 'post',
        data
    });
}

// 修改多语言  单元格
export function langue_cell_update(data) {
    return request({
        url: `language/detail/update`,
        method: 'post',
        data
    });
}

// 获取 菜单/菜单列表
export function language_menu_list(data) {
    return request({
        url: `language/menu/page`,
        method: 'post',
        data
    });
}

// 获取 菜单/菜单分组
export function language_menu_group(data) {
    return request({
        url: `language/menu/child/page`,
        method: 'post',
        data
    });
}

// 获取 菜单/餐品名称列表
export function language_meal_list(data) {
    return request({
        url: `language/meal/page`,
        method: 'post',
        data
    });
}

// 获取 菜单/餐品描述列表
export function language_meal_des_list(data) {
    return request({
        url: `language/meal/des/page`,
        method: 'post',
        data
    });
}

// 获取 菜单/餐品规格
export function language_meal_strategy_list(data) {
    return request({
        url: `language/meal/price/strategy/page`,
        method: 'post',
        data
    });
}

// 获取 菜单/口味加料库
export function language_charge_list(data) {
    return request({
        url: `language/material/page`,
        method: 'post',
        data
    });
}

// 获取 就餐方式
export function language_dingstyle_list(data) {
    return request({
        url: `language/dingstyle/page`,
        method: 'post',
        data
    });
}

// 获取 快速备注 / 退款原因    type: 1 -> 备注    type:2 -> 退款原因
export function language_quicktabs_list(data) {
    return request({
        url: `language/quicktabs/page`,
        method: 'post',
        data
    });
}

// 清空多语言
export function language_colcell_remove(data) {
    return request({
        url: `language/detail/remove`,
        method: 'delete',
        data
    });
}

// 重置多语言
export function language_colcell_reset(data) {
    return request({
        url: `language/detail/reset`,
        method: 'post',
        data
    });
}
//多语言导出/language/detail/export/{merchantId}
export function language_export(merchantId) {
    return request({
        url: `language/detail/export/${merchantId}`,
        method: 'get',
        responseType: 'blob'
    });
}
//导入多语言/language/detail/import/{merchantId}
export function language_import(merchantId, data) {
    return request({
        url: `language/detail/import/${merchantId}`,
        method: 'post',
        data
    });
}

//获取就餐方式多语言
export function language_dingstyle_map(merchantId) {
    return request({
        url: `language/dingstyle/map/${merchantId}`,
        method: 'get'
    });
}
