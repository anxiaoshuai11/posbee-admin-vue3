/**
 *@author: Jarvan
 *@date: 2023-07-24 11:39:45
 *@description: 打印机相关的字典配置
 *@param:
 */

import i18n from '@/libs/i18n';
//页眉（门店信息）
export const storeInfoOptions = [
    { label: i18n.t('storeLogo'), value: 'logo' },
    { label: i18n.t('merchantName'), value: 'name' },
    { label: i18n.t('storeAddress'), value: 'address' },
    { label: i18n.t('storePhone'), value: 'mobile' }
];
//门店信息其他配置
export const merchantOther_1 = [
    { label: i18n.t('number'), value: 'orderSort' },
    { label: i18n.t('eatWay'), value: 'orderType' },
    { label: i18n.t('foodCode'), value: 'ticketNum' }
];
//门店信息其他配置
export const merchantOther_2 = [
    { label: i18n.t('orderWay'), value: 'channel' },
    { label: i18n.t('timeofOrder'), value: 'createTime' }
];
//底部留白
export const blankOptions = [
    { label: i18n.t('noWhiteSpace'), value: 0 },
    { label: i18n.t('1line'), value: 1 },
    { label: i18n.t('2line'), value: 2 },
    { label: i18n.t('3line'), value: 3 },
    { label: i18n.t('4line'), value: 4 },
    { label: i18n.t('5line'), value: 5 },
    { label: i18n.t('6line'), value: 6 },
    { label: i18n.t('7line'), value: 7 },
    { label: i18n.t('8line'), value: 8 },
    { label: i18n.t('9line'), value: 9 },
    { label: i18n.t('10line'), value: 10 }
];
//联系人信息
export const userOptions = [
    { label: i18n.t('contactPeople'), value: 'userName' },
    { label: i18n.t('shippingAddress'), value: 'address' },
    { label: i18n.t('customerPhone'), value: 'mobile' },
    //顾客取餐时间
    { label: i18n.t('customerPickupTime'), value: 'mealPickupTime' }
];
//餐品信息
export const mealOptions = [
    { label: i18n.t('mealsNumber'), value: 'quantity' },
    { label: i18n.t('mealName'), value: 'mealName' },
    { label: i18n.t('mealsPrices'), value: 'mealPrice' },
    { label: i18n.t('itemNotes'), value: 'note' },
    { label: i18n.t('divingLine'), value: 'partingLine' }
];
//订单信息
export const orderOptions = [
    { label: i18n.t('orderNumber'), value: 'orderSn' },
    { label: i18n.t('paymentStatus'), value: 'payStatus' },
    { label: i18n.t('paymentMethods'), value: 'payType' },
    { label: i18n.t('orderNotes'), value: 'orderNote' }
];
//价格信息
export const priceOptions = [
    { label: i18n.t('subtotal'), value: 'smallTotal' },
    { label: i18n.t('creditForPoint'), value: 'discountAmount' },
    { label: i18n.t('couponText'), value: 'couponDiscountPrice' },
    { label: i18n.t('tax'), value: 'tax' },
    { label: i18n.t('tip'), value: 'tip' },
    { label: i18n.t('displayNamePopover'), value: 'transactionFee' },
    { label: i18n.t('convFee'), value: 'convFee' },
    { label: i18n.t('package'), value: 'boxFee' },
    { label: i18n.t('serviceCharge'), value: 'serviceFee' },
    { label: i18n.t('deliveryFee'), value: 'deliveryFee' },
    { label: i18n.t('total'), value: 'subTotal' },
    { label: i18n.t('cardCashPrice'), value: 'cardCashPrice' }
];
//订单条形码
export const barCodeOptions = [{ label: i18n.t('orderBarcode'), value: 'barCode' }];

//小票打印
export function printMethodOptionFun() {
    return [
        { label: i18n.t('printOrderCombined'), value: 1 },
        { label: i18n.t('printOrderPreLine'), value: 2 },
        //原来的只开单品打印
        { label: i18n.t('printIndividualDishOrder'), value: 3 },
        //原来的一菜一单
        { label: i18n.t('printIndividualItemOrder'), value: 4 }
    ];
}
