import request from '../index';

//================================================================ 退款

//获取组织列表
export function organizationList() {
    return request({
        url: `organization/list`,
        method: 'get'
    });
}
//组织详情
export function organizationDetail(params) {
    return request({
        url: `organization/info/id`,
        method: 'get',
        params
    });
}
//新增组织
export function addOrganization(params) {
    return request({
        url: `organization/add`,
        method: 'get',
        params
    });
}
//修改组织信息
export function updateOrganization(params) {
    return request({
        url: `organization/update`,
        method: 'get',
        params
    });
}
//根据组织id查询店铺列表
export function organizationMerchantList(params) {
    return request({
        url: `organization/merchant/List`,
        method: 'get',
        params
    });
}

//没有组织的门店
export function disorganizationMerchantList() {
    return request({
        url: `organization/merchant/list/user`,
        method: 'get'
    });
}

//组织添加门店
export function organizationMerchantAdd(params) {
    return request({
        url: `organization/merchant/add`,
        method: 'get',
        params
    });
}
//组织移除门店
export function organizationMerchantRemove(params) {
    return request({
        url: `organization/merchant/remove`,
        method: 'get',
        params
    });
}
