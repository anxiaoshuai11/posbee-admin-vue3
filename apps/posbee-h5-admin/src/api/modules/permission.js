import request from '../index';

//功能开关
export function get_function_switch(merchantId) {
    // 如果是全店(All Locations)的占位值，不调用后端接口，直接返回一个已解析的空对象
    // 这样可以避免请求到类似 /merchant/function/__all_locations 导致的 500 错误
    if (merchantId === '__all_locations') {
        return Promise.resolve({});
    }

    return request({
        url: `merchant/function/${merchantId}`,
        method: 'post'
    });
}
