import request from '../index';

export function get_qr_code_diy(params) {
    return request({
        url: 'merchant/marketing/qrcode',
        method: 'get',
        params
    });
}

export function update_qr_code_diy(data) {
    return request({
        url: 'merchant/marketing/qrcode',
        method: 'post',
        data
    });
}

export function get_welcome_page(params) {
    return request({
        url: 'merchant/marketing/welcome',
        method: 'get',
        params
    });
}

export function update_welcome_page(data) {
    return request({
        url: 'merchant/marketing/welcome',
        method: 'post',
        data
    });
}

export function download_marketing_qrcode(param) {
    return request({
        url: `merchant/marketing/qrcode/download/${param.merchantId}/${param.templateId}`,
        method: 'get',
        responseType: 'blob'
    });
}

export function marketing_welcomeUrl(merchantId) {
    return request({
        url: `merchant/marketing/welcome/url/${merchantId}`,
        method: 'get'
    });
}

// 保存upsell设置
export function upsell_setting(data) {
    return request({
        url: 'upsell/setting',
        method: 'post',
        data
    });
}

// 获取upsell设置
export function get_upsell(params) {
    return request({
        url: 'upsell/setting/merchant',
        method: 'get',
        params
    });
}

//获取短信数
export function get_sms_number(data) {
    return request({
        url: 'sms/batch/total',
        method: 'post',
        data
    });
}
//生成营销二维码图片【店铺营销】
export function merchant_marketing_qrcode_image(params) {
    return request({
        url: 'merchant/marketing/qrcode/image',
        method: 'get',
        params,
        responseType: 'blob'
    });
}

//获取会员设置
export function get_member_setting(data) {
    return request({
        url: 'merchant/marketing/unconfigured/modules',
        method: 'post',
        data
    });
}
