import request from '../index';

// 礼品卡列表
export function get_gift_card_list(data) {
    return request({
        url: 'gift/page',
        method: 'post',
        data
    });
}

//礼品卡详情
export function gift_detail(data) {
    return request({
        url: `gift/detail/${data.giftCardId}`,
        method: 'post'
    });
}

//充值列表
export function gift_pay_page(data) {
    return request({
        url: 'gift/pay/page',
        method: 'post',
        data
    });
}

//使用列表
export function gift_transaction_page(data) {
    return request({
        url: 'gift/transaction/page',
        method: 'post',
        data
    });
}

// 获取 Factor4 礼品卡设置
export function get_factor_gift_setting(params) {
    return request({
        url: '/factor/gift/setting',
        method: 'get',
        params
    });
}
