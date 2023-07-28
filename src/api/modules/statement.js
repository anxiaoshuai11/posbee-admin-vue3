import request from '../index'

//获取销售报表概览 /report/sale/overview
export function report_sale_overview(data) {
    return request({
        url: 'report/sale/overview',
        method: 'post',
        data,
    })
}

//导出销售报表概览 /report/export/overview
export function export_report_overview(params) {
    return request({
        url: `report/export/overview`,
        method: 'get',
        params,
        responseType: 'blob'
    })
}

//获取就餐方式-报表 /report/sale/order/type
export function report_sale_order_type(data) {
    return request({
        url: 'report/sale/order/type',
        method: 'post',
        data,
    })
}

//获取支付方式-报表 /report/sale/pay
export function report_sale_pay(data) {
    return request({
        url: 'report/sale/pay',
        method: 'post',
        data,
    })
}

//获取信用卡类型-报表 /report/sale/card
export function report_sale_card(data) {
    return request({
        url: 'report/sale/card',
        method: 'post',
        data,
    })
}

//获取积分-报表 /report/sale/point
export function report_sale_point(data) {
    return request({
        url: 'report/sale/point',
        method: 'post',
        data,
    })
}

//获取税-报表 /report/sale/tax
export function report_sale_tax(data) {
    return request({
        url: 'report/sale/tax',
        method: 'post',
        data,
    })
}

//获取餐品TOP10-报表 /report/sale/meal/ten
export function report_sale_meal(data) {
    return request({
        url: 'report/sale/meal/ten',
        method: 'post',
        data,
    })
}

//获取口味加料库TOP10-报表 /report/sale/modifier/ten
export function report_sale_modifier(data) {
    return request({
        url: 'report/sale/modifier/ten',
        method: 'post',
        data,
    })
}

//获取销售分类TOP10-报表 /report/sale/class/ten
export function report_sale_class(data) {
    return request({
        url: 'report/sale/class/ten',
        method: 'post',
        data,
    })
}

//导出销售图表 /report/export/sale/chart
export function export_report_sale_chart(params) {
    return request({
        url: `report/export/sale/chart`,
        method: 'get',
        params,
        responseType: 'blob'
    })
}

//获取销售图表 /report/sale/chart
export function report_sale_chart(data) {
    return request({
        url: 'report/sale/chart',
        method: 'post',
        data,
    })
}

//导出菜单排行榜 /report/export/menu/rank
export function export_report_menu_rank(params) {
    return request({
        url: `report/export/menu/rank`,
        method: 'get',
        params,
        responseType: 'blob'
    })
}
