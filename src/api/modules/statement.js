import request from '../index'

//获取销售报表概览 /report/sale/overview
export function report_sale_overview(data) {
    return request({
        url: 'report/sale/overview',
        method: 'post',
        data,
    })
}

//获取就餐方式报表 /report/sale/order/type
export function report_sale_order_type(data) {
    return request({
        url: 'report/sale/order/type',
        method: 'post',
        data,
    })
}

//获取支付方式报表 /report/sale/pay
export function report_sale_pay(data) {
    return request({
        url: 'report/sale/pay',
        method: 'post',
        data,
    })
}
