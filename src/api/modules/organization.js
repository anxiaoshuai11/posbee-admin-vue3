import request from '../index';

//================================================================ 退款

//获取组织列表
export function organization_list() {
    return request({
        url: `organization/list`,
        method: 'get'
    });
}
//组织详情
export function organization_detail(params) {
    return request({
        url: `organization/info/id`,
        method: 'get',
        params
    });
}
//新增组织
export function add_organization(params) {
    return request({
        url: `organization/add`,
        method: 'get',
        params
    });
}
//修改组织信息
export function update_organization(params) {
    return request({
        url: `organization/update`,
        method: 'get',
        params
    });
}
//根据组织id查询店铺列表
export function organization_merchant_list(params) {
    return request({
        url: `organization/merchant/List`,
        method: 'get',
        params
    });
}

//根据组织id查询店铺列表(可免登录使用)
export function merchant_list_by_organization(params) {
    return request({
        url: `merchant/list/by/organization`,
        method: 'get',
        params
    });
}

//没有组织的门店
export function disorganization_merchant_list() {
    return request({
        url: `organization/merchant/list/user`,
        method: 'get'
    });
}

//组织添加门店
export function organization_merchant_add(params) {
    return request({
        url: `organization/merchant/add`,
        method: 'get',
        params
    });
}
//组织移除门店
export function organization_merchant_remove(params) {
    return request({
        url: `organization/merchant/remove`,
        method: 'get',
        params
    });
}
