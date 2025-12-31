import request from '../index';

// 添加用户
export function add_customer(data) {
    return request({
        url: 'user/create/new',
        method: 'post',
        data
    });
}
// 批量添加用户
export function add_customer_batch(data) {
    return request({
        url: 'user/add/batch',
        method: 'post',
        data
    });
}

//校验邮箱是否重复
export function check_email(params) {
    return request({
        url: 'user/email/check',
        method: 'get',
        params
    });
}

// 获取客户详情
export function get_customer_detail(params) {
    return request({
        url: 'user/detail',
        method: 'get',
        params
    });
}

// 获取客户列表
export function get_customer_list(data) {
    return request({
        url: 'user/list/total',
        method: 'post',
        data
    });
}

// 客户添加标签
export function add_customer_tag(params) {
    return request({
        url: 'user/tag/add',
        method: 'get',
        params
    });
}

// 修改用户信息
export function update_customer(data) {
    return request({
        url: 'user/update/detail',
        method: 'post',
        data
    });
}

// 更新用户头像
export function update_user_avatar(data) {
    return request({
        url: 'user/headimg/update',
        method: 'post',
        data
    });
}

// 导入商家用户数据
export function user_import(data) {
    return request({
        url: 'user/import',
        method: 'post',
        data
    });
}

// 导入客户信息前校验Excel文件
export function user_import_excel_verify(data) {
    return request({
        url: 'user/import/excel/verify',
        method: 'post',
        data
    });
}
// 导入客户信息Excel文件
export function user_import_excel(data) {
    return request({
        url: 'user/import/excel',
        method: 'post',
        data
    });
}
// 导入客户信息Excel文件进度
export function user_import_excel_progress(data) {
    return request({
        url: 'user/import/excel/progress',
        method: 'post',
        data
    });
}
// 删除导入客户信息Excel文件进度
export function delete_import_excel_progress(data) {
    return request({
        url: 'user/import/excel/progress',
        method: 'delete',
        data
    });
}

// =================================== 客户 黑名单

// 用户黑名单列表
export function customer_list(data) {
    return request({
        url: 'mobile/black/page',
        method: 'post',
        data
    });
}

// 用户黑名单   新增
export function customer_black_add(data) {
    return request({
        url: 'mobile/black/create',
        method: 'post',
        data
    });
}

// 用户黑名单   修改
export function customer_black_update(data) {
    return request({
        url: 'mobile/black/update',
        method: 'put',
        data
    });
}

// 用户黑名单   删除
export function customer_black_delete(data) {
    return request({
        url: 'mobile/black/remove/',
        method: 'delete',
        data
    });
}

// =======================================================  积分

// 商家积分列表
export function point_merchant_list(data) {
    return request({
        url: 'point/merchant/list',
        method: 'post',
        data
    });
}

// 保存积分设置
export function point_setting_post(data) {
    return request({
        url: 'point/setting/update/by/organization',
        method: 'post',
        data
    });
}

// 获取积分设置
export function point_setting_get(params) {
    return request({
        url: 'point/setting/by/organization',
        method: 'post',
        params
    });
}

// 根据手机号获取客户积分
export function point_user_mobile(params) {
    return request({
        url: 'point/user/mobile',
        method: 'get',
        params
    });
}

// 积分删减操作
export function point_option_post(data) {
    return request({
        url: 'point/option',
        method: 'post',
        data
    });
}

//导出用户表头信息（下载模板）/user/export/template
export function user_export_template() {
    return request({
        url: `user/export/template`,
        method: 'get',
        responseType: 'blob'
    });
}
//导出用户信息/user/export
export function user_export(data) {
    return request({
        url: 'user/export',
        method: 'post',
        responseType: 'blob',
        data
    });
}

//保存积分兑换餐品配置
export function add_points_exchange(data) {
    return request({
        url: 'meal/ptm/save',
        method: 'post',
        data
    });
}

//获取积分兑换餐品配置
export function get_points_exchange(data) {
    return request({
        url: 'meal/ptm/list',
        method: 'post',
        data
    });
}

//删除积分兑换餐品配置
export function delete_points_exchange(data) {
    return request({
        url: `meal/ptm/delete?id=${data.id}&merchantId=${data.merchantId}`,
        method: 'delete'
    });
}

//获取有换餐的menu列表
export function get_points_exchange_menu(params) {
    return request({
        url: '/meal/ptm/menu',
        method: 'get',
        params
    });
}

//发布积分兑换餐品
export function publish_points_exchange(merchantId) {
    return request({
        url: `/meal/ptm/publish/${merchantId}`,
        method: 'post'
    });
}
//检查是否已配置扫码获取积分二维码
export function printing_ticket_points_qr_enabled(merchantId) {
    return request({
        url: `/printing/ticketconfig/${merchantId}/points_qr_enabled`,
        method: 'get'
    });
}
