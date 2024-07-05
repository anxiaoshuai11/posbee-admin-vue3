import request from '../index';

//功能开关
export function getFunctionSwitch(merchantId) {
    return request({
        url: `merchant/function/${merchantId}`,
        method: 'post'
    });
}
