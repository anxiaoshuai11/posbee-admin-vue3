import request from '../index';

//happy hour分页查询
export function get_happy_hour_list(data) {
    return request({
        url: 'merchant/marketing/happy/hour/setting/page',
        method: 'post',
        data
    });
}

//happy hour详情
export function get_happy_hour_detail(params) {
    return request({
        url: 'merchant/marketing/happy/hour/setting/detail',
        method: 'get',
        params
    });
}

//happy hour新增
export function happy_hour_create(data) {
    return request({
        url: 'merchant/marketing/happy/hour/setting/create',
        method: 'post',
        data
    });
}

//happy hour修改
export function happy_hour_edit(data) {
    return request({
        url: 'merchant/marketing/happy/hour/setting/edit',
        method: 'put',
        data
    });
}

//happy hour删除
export function happy_hour_remove(data) {
    return request({
        url: 'merchant/marketing/happy/hour/setting/remove',
        method: 'delete',
        data
    });
}
