import request from '../index';

//bogo分页查询
export function get_bogo_list(data) {
    return request({
        url: 'merchant/marketing/bogo/setting/page',
        method: 'post',
        data
    });
}

//bogo详情
export function get_bogo_detail(params) {
    return request({
        url: 'merchant/marketing/bogo/setting/detail',
        method: 'get',
        params
    });
}

//bogo新增
export function bogo_create(data) {
    return request({
        url: 'merchant/marketing/bogo/setting/create',
        method: 'post',
        data
    });
}

//bogo修改
export function bogo_edit(data) {
    return request({
        url: 'merchant/marketing/bogo/setting/edit',
        method: 'put',
        data
    });
}

//bogo删除
export function bogo_remove(data) {
    return request({
        url: 'merchant/marketing/bogo/setting/remove',
        method: 'delete',
        data
    });
}
