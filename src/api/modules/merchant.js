import request from '../index';

// 设置默认门店
export function setLastMerchant(params) {
    return request({
        url: 'merchant/account/last',
        method: 'get',
        params
    });
}

// 获取列表
export function getMerchantList(params) {
    return request({
        url: 'merchant',
        method: 'get',
        params
    });
}

// 获取门店列表 未创建门店已加入其他门店的门店列表
export function getOtherStoreList() {
    return request({
        url: 'merchant/server',
        method: 'get'
    });
}

// 创建门店
export function addMerchant(data) {
    return request({
        url: 'merchant',
        method: 'post',
        data
    });
}

// 用户注册
export function userRegister(data) {
    return request({
        url: 'merchant/account/reg',
        method: 'post',
        data
    });
}

// 门店详情
export function getMerchantDetail(params) {
    return request({
        url: 'merchant/detail',
        method: 'get',
        params
    });
}

// 用户详情
export function getManageUserVO(params) {
    return request({
        url: 'merchant/account/manage/user',
        method: 'get',
        params
    });
}

// 编辑门店
export function updateMerchant(data) {
    return request({
        url: 'merchant/detail',
        method: 'put',
        data
    });
}
//获取生日短信的内容 GET /merchant/birthday/{merchantId}
export function getBirthdayContent(merchantId) {
    return request({
        url: `merchant/birthday/${merchantId}`,
        method: 'get'
    });
}
//跟新生日短信的内容/merchant/birthday
export function updateBirthdayContent(data) {
    return request({
        url: `/merchant/birthday`,
        method: 'put',
        data
    });
}

// 用户上传菜单图片
export function uploadMenuImage(data) {
    return request({
        url: 'merchant/ocr/create',
        method: 'post',
        data
    });
}

// 用户获取菜单图片
export function getMenuImage(data) {
    return request({
        url: 'merchant/ocr/list',
        method: 'post',
        data
    });
}

// 用户删除菜单图片
export function deleteMenuImage(id) {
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
