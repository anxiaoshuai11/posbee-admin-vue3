// 桌台管理
import request from '../index';

// 获取区域信息列表(包含桌台信息)
export function area_list(params) {
    return request({
        url: 'table/area/list',
        method: 'get',
        params
    });
}
// 获取区域信息列表(不包含桌台信息)
export function area_list_notable(params) {
    return request({
        url: 'table/area/list/notable',
        method: 'get',
        params
    });
}
// 根据ID获取区域信息
export function area_detail(params) {
    return request({
        url: 'table/area/select/areaId',
        method: 'get',
        params
    });
}
// 新增区域信息
export function area_add(data) {
    return request({
        url: 'table/area/save',
        method: 'post',
        data
    });
}
// 更新区域信息
export function area_update(data) {
    return request({
        url: 'table/area/update',
        method: 'put',
        data
    });
}
// 批量更新区域信息
export function area_update_batch(data) {
    return request({
        url: 'table/area/update/batch',
        method: 'put',
        data
    });
}
// 删除区域信息
export function area_delete(data) {
    return request({
        url: 'table/area/delete',
        method: 'delete',
        data,
        headers: { 'content-type': 'application/json' }
    });
}
// 批量删除区域信息
export function area_delete_batch(data) {
    return request({
        url: 'table/area/delete/batch',
        method: 'delete',
        data,
        headers: { 'content-type': 'application/json' }
    });
}
// 获取桌台信息列表（不分页）
export function table_list(params) {
    return request({
        url: 'table/list',
        method: 'get',
        params
    });
}
// 获取桌台信息列表（分页）
export function table_page(params) {
    return request({
        url: 'table/page',
        method: 'get',
        params
    });
}
// 根据桌台ID获取桌台信息
export function table_detail(params) {
    return request({
        url: 'table/select/tableId',
        method: 'get',
        params
    });
}
// 新增桌台信息
export function table_add(data) {
    return request({
        url: 'table/save',
        method: 'post',
        data
    });
}
// 批量新增桌台信息
export function table_add_batch(data) {
    return request({
        url: 'table/save/batch',
        method: 'post',
        data
    });
}
// 更新桌台信息
export function table_update(data) {
    return request({
        url: 'table/update',
        method: 'put',
        data
    });
}
// 批量更新桌台信息
export function table_update_batch(data) {
    return request({
        url: 'table/update/batch',
        method: 'put',
        data
    });
}
// 删除桌台信息
export function table_delete_batch(data) {
    return request({
        url: 'table/delete/batch',
        method: 'delete',
        data,
        headers: { 'content-type': 'application/json' }
    });
}
// 导出桌台二维码
export function table_export_qrcode(params) {
    return request({
        url: 'table/export/qrcode',
        method: 'get',
        params,
        responseType: 'blob'
    });
}
// 判断桌台是否重名
export function table_is_duplicate(params) {
    return request({
        url: 'table/export/qrcode/verify',
        method: 'get',
        params
    });
}
