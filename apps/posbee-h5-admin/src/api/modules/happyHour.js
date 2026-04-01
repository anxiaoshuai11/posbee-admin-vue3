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

//满额赠菜新增/修改
export function enough_money_send(data) {
    return request({
        url: 'merchant/marketing/spend/reward/setting',
        method: 'post',
        data
    });
}

//满额赠菜分页
export function enough_money_send_page(data) {
    return request({
        url: 'merchant/marketing/spend/reward/page',
        method: 'post',
        data
    });
}

//满额赠菜删除
export function enough_money_send_remove(data) {
    return request({
        url: 'merchant/marketing/spend/reward/setting/remove',
        method: 'delete',
        data
    });
}

//满额赠菜详情
export function enough_money_send_detail(params) {
    return request({
        url: 'merchant/marketing/spend/reward/setting/detail',
        method: 'get',
        params
    });
}
