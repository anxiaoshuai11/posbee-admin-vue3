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
