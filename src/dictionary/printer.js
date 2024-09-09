/**
 *@author: Jarvan
 *@date: 2023-07-24 11:39:45
 *@description: 打印机相关的字典配置
 *@param:
 */

import i18n from '@/libs/i18n';
//小票的标签
export const receiptList = [
    { schemeType: 1, label: i18n.t('bussinessUnit'), value: 1, switched: true },
    { schemeType: 1, label: i18n.t('customUnit'), value: 2, switched: false },
    { schemeType: 2, label: i18n.t('kitchMenuTicket'), value: 3 },
    { schemeType: 3, label: i18n.t('mealTicket'), value: 4 }
];
//方案名称
export const typeOption = [
    { label: i18n.t('orderTicket'), value: 1 },
    { label: i18n.t('kitchenTicket'), value: 2 },
    { label: i18n.t('labelReceipt'), value: 3 }
    // { label: '交易小票', value: 4 }
];

//就餐方式
export const diningStyleOption = [
    { label: i18n.t('delivery_2'), value: 2 },
    { label: i18n.t('pickup'), value: 3 },
    { label: i18n.t('carPickUp'), value: 4 },
    { label: i18n.t('dine'), value: 1 },
    { label: i18n.t('walkIn'), value: 12 }
];
//提示音
export const cueToneOption = [
    { label: i18n.t('noTone'), value: 0 },
    { label: i18n.t('1tone'), value: 1 },
    { label: i18n.t('2tone'), value: 2 },
    { label: i18n.t('3tone'), value: 3 }
];
//打印份数
export const copiesOption = [
    { label: i18n.t('1serving'), value: 1 },
    { label: i18n.t('2serving'), value: 2 },
    { label: i18n.t('3serving'), value: 3 }
];
//字体
export const fontOption = [{ label: i18n.t('defaultFont'), value: 'default' }];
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
    { label: i18n.t('divingLine'), value: 'partingLine' },
    { label: i18n.t('orderNotes'), value: 'orderNote' }
];
//订单信息
export const orderOptions = [
    { label: i18n.t('orderNumber'), value: 'orderSn' },
    { label: i18n.t('payStatus'), value: 'payStatus' },
    { label: i18n.t('paymentMethods'), value: 'payType' }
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
// 订单条形码
export const barCodeOptions = [{ label: i18n.t('orderBarcode'), value: 'barCode' }];
// 交易及小费信息
export const tipsOptions = [{ label: i18n.t('tipSuggestions'), value: 'tipSuggestions' }];
//餐品价格为0
export const hideMealPriceOption = [
    { label: i18n.t('notHideMeals'), value: true },
    { label: i18n.t('hideMeals'), value: false }
];
//标签打印的配置
export const tagTicketOptions = [
    { type: 'merchant', label: i18n.t('contactPeople'), value: 'userName' },
    { type: 'merchant', label: i18n.t('phoneTailNumber'), value: 'userMobileEnd' },
    { type: 'merchant', label: i18n.t('merchantName'), value: 'merchantName' },
    { type: 'merchant', label: i18n.t('storePhone'), value: 'merchantMobile' },
    { type: 'merchant', label: i18n.t('storeAddress'), value: 'merchantAddress' },
    { type: 'order', label: i18n.t('number'), value: 'orderSort' },
    { type: 'order', label: i18n.t('eatWay'), value: 'orderType' },
    { type: 'order', label: i18n.t('timeofOrder'), value: 'createTime' },
    { type: 'meal', label: i18n.t('mealName'), value: 'mealName' },
    { type: 'meal', label: i18n.t('mealsPrices'), value: 'mealPrice' },
    { type: 'meal', label: i18n.t('mealNotes'), value: 'mealNote' }
];
//前台打印尺寸
export const foregroundPageSizeOptions = [{ label: "3 1/8'' X 230'" }];
//后厨打印尺寸
export const kitchenPageSizeOptions = [{ label: "3 1/8'' X 230'" }];
//小票打印
export const tagPageSizeOptions = [{ label: "2 1/4'' X 1 1/4''" }];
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
