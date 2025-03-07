import request from '../index';

//merchant/pos/setting/pay/first
export function merchant_pos_setting_pay_first(params) {
    return request({
        url: 'merchant/pos/setting/pay/first',
        method: 'get',
        params
    });
}
export function save_merchant_pos_setting_pay_first(data) {
    return request({
        url: 'merchant/pos/setting/pay/first',
        method: 'post',
        data
    });
}
