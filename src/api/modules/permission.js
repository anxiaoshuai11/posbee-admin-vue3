import request from '../index';

//功能开关
export function get_function_switch(merchantId) {
    return request({
        url: `merchant/function/${merchantId}`,
        method: 'post'
    });
}
