import request from '../index';

//merchant/pos/setting/pay/first
export function merchant_pos_setting_pay_first(params) {
    return request({
        url: 'merchant/pos/setting/pay/first',
        method: 'get',
        params
    });
}
export function save_merchant_pos_setting_pay_first(data) {
    return request({
        url: 'merchant/pos/setting/pay/first',
        method: 'post',
        data
    });
}

// 获取报表设置
export function get_report_setting(params) {
    return request({
        url: 'report/setting/get/report/setting',
        method: 'get',
        params
    });
}

// 保存报表设置
export function save_report_setting(data) {
    return request({
        url: 'report/setting/save/report/setting',
        method: 'post',
        data
    });
}

// 组织查询积分设置
export function get_points_setting(params) {
    return request({
        url: 'point/setting/by/organization',
        method: 'post',
        params
    });
}

// 组织保存积分设置
export function save_points_setting(data) {
    return request({
        url: 'point/setting/update/by/organization',
        method: 'post',
        data
    });
}
