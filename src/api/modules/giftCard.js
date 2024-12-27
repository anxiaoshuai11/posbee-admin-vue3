import request from '../index';

// 礼品卡列表
export function getGiftCardList(data) {
    return request({
        url: 'gift/page',
        method: 'post',
        data
    });
}

//礼品卡详情
export function giftDetail(data) {
    return request({
        url: `gift/detail/${data.giftCardId}`,
        method: 'post'
    });
}

//充值列表
export function giftPayPage(data) {
    return request({
        url: 'gift/pay/page',
        method: 'post',
        data
    });
}

//使用列表
export function giftTransactionPage(data) {
    return request({
        url: 'gift/transaction/page',
        method: 'post',
        data
    });
}
