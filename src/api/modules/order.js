import request from '../index'


/*====================订单===========================*/


//获取订单列表
export function order_list(data) {
    return request({
        url: `order/list`,
        method: 'post',
        data,
    })
}

//获取订单详情
export function order_list_detail(params) {
    return request({
        url: 'order/info',
        method: 'get',
        params,
    })
}

//获取订单基础设置
export function order_base_get(params) {
    return request({
        url: 'order/setting/base',
        method: 'get',
        params,
    })
}

//保存订单基础设置
export function order_base_post(data) {
    return request({
        url: `order/setting/base`,
        method: 'post',
        data,
    })
}

// =============================================== 线上点餐设置

//查询online订单设置
export function online_set_get(params) {
    return request({
        url: 'online/setting',
        method: 'get',
        params,
    })
}

//保存online订单设置
export function online_base_post(data) {
    return request({
        url: `online/setting/base`,
        method: 'post',
        data,
    })
}