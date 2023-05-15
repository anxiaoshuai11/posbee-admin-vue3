import request from '../index'


/*====================支付===========================*/

//获取支付渠道（支付方式）
export function payment_channel(params) {
    return request({
        url: 'payment/setting/channel',
        method: 'get',
        params,
    })
}

//支付渠道开启状态
export function payment_channel_Enable(data) {
    return request({
        url: 'payment/setting/channel/enable',
        method: 'post',
        data,
    })
}


//==============================================================退款设置

// 获取退款相关设置
export function payment_refund_get(params) {
    return request({
        url: '/payment/setting/refund',
        method: 'get',
        params,
    })
}
// 保存退款相关设置
export function payment_refund_post(data) {
    return request({
        url: '/payment/setting/refund',
        method: 'post',
        data,
    })
}