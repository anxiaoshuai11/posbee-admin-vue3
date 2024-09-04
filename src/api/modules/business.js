import request from '../index';

//merchant/pos/setting/pay/first
export function merchantPosSettingPayFirst(params) {
    return request({
        url: 'merchant/pos/setting/pay/first',
        method: 'get',
        params
    });
}
export function saveMerchantPosSettingPayFirst(data) {
    return request({
        url: 'merchant/pos/setting/pay/first',
        method: 'post',
        data
    });
}
