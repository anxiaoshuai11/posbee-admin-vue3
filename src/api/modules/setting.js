// 设置管理
import request from '../index';

//= =======标签设置 ===========
// 创建标签分类/merchant/tag/category
// export function creat_tag_category(data) {
//   return request({
//     url: 'merchant/tag/category',
//     method: 'post',
//     data,
//   })
// }

// 创建标签和分类/merchant/tag/category/both
export function creat_tag_category(data) {
    return request({
        url: 'merchant/tag/category/both',
        method: 'post',
        data
    });
}

// 获取标签分类/merchant/tag/category
export function get_tag_category(params) {
    return request({
        url: 'merchant/tag/category',
        method: 'get',
        params
    });
}
// 删除标签/merchant/tag
export function delete_tag(params) {
    return request({
        url: 'merchant/tag',
        method: 'delete',
        params
    });
}
// 删除标签大类/merchant/merchant/tag/category
export function delete_category(params) {
    return request({
        url: 'merchant/merchant/tag/category',
        method: 'delete',
        params
    });
}

// 修改大类和标签/merchant/tag/category/
export function edit_category_tag(data) {
    return request({
        url: 'merchant/tag/category',
        method: 'put',
        data
    });
}
// 设置标签分类排序/merchant/tag/category/sort
export function category_sort(data) {
    return request({
        url: 'merchant/tag/category/sort',
        method: 'post',
        data
    });
}

//= =====设备管理=========

// 设备列表/device/list
export function device_list(params) {
    return request({
        url: 'device/list',
        method: 'get',
        params
    });
}
// 创建设备/device
export function creat_device(data) {
    return request({
        url: 'device',
        method: 'post',
        data
    });
}

// 编辑设备/device
export function update_device(data) {
    return request({
        url: 'device',
        method: 'put',
        data
    });
}

// 删除设备/device
export function delete_device(params) {
    return request({
        url: 'device',
        method: 'delete',
        params
    });
}
// 解绑设备/device/unbind
export function unbind_device(data) {
    return request({
        url: 'device/unbind',
        method: 'post',
        data
    });
}

// =======发送设备码=======
export function send_device(params) {
    return request({
        url: '/device/send',
        method: 'post',
        data: params
    });
}

//获取设备分页列表
export function device_app_page(data) {
    return request({
        url: 'device/app/page',
        method: 'post',
        data
    });
}

//编辑设备
export function device_app_edit(data) {
    return request({
        url: 'device/app/edit',
        method: 'put',
        data
    });
}

//删除设备
export function device_app_del(data) {
    return request({
        url: `device/app/del/${data.id}`,
        method: 'delete',
        data
    });
}
