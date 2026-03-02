import request from '../index';
import store from '@/store';

// 设置默认门店
export function set_last_merchant(params) {
    return request({
        url: 'merchant/account/last',
        method: 'get',
        params
    });
}

// 获取列表（自动附带当前登录用户的 userId）
export function get_merchant_list(params = {}) {
    const userId = store.state.user?.userInfo?.userId;
    return request({
        // url: 'merchant/list/of/organization',
        url: '/merchant/list/of/organization/level0',
        method: 'get',
        params: { ...params, ...(userId != null ? { userId } : {}) }
    });
}

// 获取门店列表 未创建门店已加入其他门店的门店列表
export function get_other_store_list() {
    return request({
        url: 'merchant/server',
        method: 'get'
    });
}

// 创建门店
export function add_merchant(data) {
    return request({
        url: 'merchant',
        method: 'post',
        data
    });
}

// 创建门店提示
export function merchant_create_tip(data) {
    return request({
        url: 'merchant/create/tip',
        method: 'get',
        data
    });
}

// 用户注册
export function user_register(data) {
    return request({
        url: 'merchant/account/reg',
        method: 'post',
        data
    });
}

// 门店详情
export function get_merchant_detail(params) {
    return request({
        url: 'merchant/detail',
        method: 'get',
        params
    });
}

// 用户详情
export function get_manage_user_VO(params) {
    return request({
        url: 'merchant/account/manage/user',
        method: 'get',
        params
    });
}

// 编辑门店
export function update_merchant(data) {
    return request({
        url: 'merchant/detail',
        method: 'put',
        data
    });
}
// 门店变更组织
export function merchant_change_organization(data) {
    return request({
        url: 'merchant/change/organization',
        method: 'put',
        data
    });
}
//获取生日短信的内容 GET /merchant/birthday/{merchantId}
export function get_birthday_content(merchantId) {
    return request({
        url: `merchant/birthday/${merchantId}`,
        method: 'get'
    });
}
//跟新生日短信的内容/merchant/birthday
export function update_birthday_content(data) {
    return request({
        url: `/merchant/birthday`,
        method: 'put',
        data
    });
}

// 用户上传菜单图片
export function upload_menu_image(data) {
    return request({
        url: 'merchant/ocr/create',
        method: 'post',
        data
    });
}

// 用户获取菜单图片
export function get_menu_image(data) {
    return request({
        url: 'merchant/ocr/list',
        method: 'post',
        data
    });
}

// 用户删除菜单图片
export function delete_menu_image(id) {
    return request({
        url: `merchant/ocr/remove/${id}`,
        method: 'delete'
    });
}

// 修改商家功能开关
export function update_merchant_function(data) {
    return request({
        url: 'merchant/function',
        method: 'post',
        data
    });
}
//检查域名的可用性
export function merchant_domain_check(data) {
    return request({
        url: `merchant/domain/check?merchantId=${data.merchantId}&seoDomain=${data.seoDomain}`,
        method: 'get'
    });
}
