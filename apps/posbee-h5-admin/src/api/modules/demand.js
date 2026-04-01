import request from '../index';

// 添加特殊要求
export function add_material(data) {
    return request({
        url: 'material/create',
        method: 'post',
        data
    });
}

// 获取特殊要求列表用于排序
export function get_list_for_sort(data) {
    return request({
        url: 'material/list',
        method: 'post',
        data
    });
}

// 分页获取特殊要求列表
export function get_list(data) {
    return request({
        url: 'material/page',
        method: 'post',
        data
    });
}

//分组排序
export function sort_group(data) {
    return request({
        url: 'material/sort',
        method: 'post',
        data
    });
}

//获取详情
export function get_group_detail(data) {
    return request({
        url: `material/detail/${data}`,
        method: 'post',
        data
    });
}

//修改详情
export function group_update(data) {
    return request({
        url: 'material/update',
        method: 'PUT',
        data
    });
}

//删除
export function group_delete(data) {
    return request({
        url: `material/remove`,
        method: 'DELETE',
        data
    });
}

//检查重复
export function group_check(data) {
    return request({
        url: `material/options/check`,
        method: 'post',
        data
    });
}
