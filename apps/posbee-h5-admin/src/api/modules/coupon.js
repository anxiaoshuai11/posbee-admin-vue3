// 优惠券
import request from '../index';

// 优惠券列表
export function coupon_list(params) {
    return request({
        url: 'coupon/list',
        method: 'get',
        params
    });
}

//获取新会员优惠券
export function coupon_list_member(params) {
    return request({
        url: 'coupon/list/member',
        method: 'get',
        params
    });
}

// 新增优惠券
export function add_coupon(data) {
    return request({
        url: 'coupon',
        method: 'post',
        data
    });
}

// 生成券码
export function coupon_code(params) {
    return request({
        url: 'coupon/code',
        method: 'get',
        params
    });
}

// 删除优惠券
export function del_coupon(couponId) {
    return request({
        url: `coupon/del/${couponId}`,
        method: 'post'
    });
}

// 更新优惠券状态
export function update_coupon(data) {
    return request({
        url: 'coupon/status',
        method: 'post',
        data
    });
}

// 优惠券详情
export function coupon_detail(params) {
    return request({
        url: 'coupon/info',
        method: 'get',
        params
    });
}
