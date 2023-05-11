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