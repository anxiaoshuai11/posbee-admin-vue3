import request from '../index';

//更评价管理配置
export function merchant_review_config(data) {
    return request({
        url: 'merchant/review/config',
        method: 'put',
        data
    });
}
//获取评价管理配置详情
export function merchant_review_config_detail(merchantId) {
    return request({
        url: `merchant/review/config/merchant/${merchantId}`,
        method: 'get'
    });
}
//查询评价列表
export function merchant_review_config_list(params) {
    return request({
        url: `merchant/review/list`,
        method: 'get',
        params
    });
}
//星级统计：每个星级的数量和百分比
export function merchant_review_star_stats(params) {
    return request({
        url: `merchant/review/star/stats`,
        method: 'get',
        params
    });
}
