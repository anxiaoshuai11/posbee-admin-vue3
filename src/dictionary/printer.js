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
    { label: i18n.t('labelReceipt'), value: 3 },
    { label: i18n.t('transactionPrinter'), value: 4 },
    { label: i18n.t('packagePrinter'), value: 5 },
    { label: i18n.t('reportPrinter'), value: 6 },
    // { label: '礼品卡充值小票', value: 7 },
    // { label: '礼品卡详情小票', value: 8 },
    // { label: '员工报表', value: 9 },
    { label: i18n.t('cashExpenditureReceipt'), value: 10 }
];

//就餐方式
export const diningStyleOption = [
    { label: i18n.t('dine'), value: 1 },
    { label: i18n.t('pickup'), value: 3 },
    { label: i18n.t('delivery_2'), value: 2 },
    { label: i18n.t('carPickUp'), value: 4 },
    { label: i18n.t('walkIn'), value: 12 }
];
// 订单渠道
export const orderChannelOption = [
    { label: 'Front Station', value: 2 },
    { label: i18n.t('onlineOrder_2'), value: 1 },
    { label: i18n.t('thirdPartyDelivery'), value: 8 }
];

// 打印方式
export const printMethod = [
    { label: i18n.t('autoPrint'), value: 0 },
    { label: i18n.t('manualPrint'), value: 1 }
];

// 打印时机
export const momentOption = [
    //下单时打印
    { label: i18n.t('printMoment1'), value: 1 },
    //结账完成时打印
    { label: i18n.t('printMoment2'), value: 2 },
    //下单和结账完成时都打印
    { label: i18n.t('printMoment3'), value: 3 }
];

// 默认打印配置
export const defaultPrintSetting = [
    {
        orderChannel: 2, //  station
        type: { label: i18n.t('autoPrint'), value: 0 },
        copies: { label: i18n.t('1serving'), value: 1 }
    },
    {
        orderChannel: 3, //  kiosk
        type: { label: i18n.t('autoPrint'), value: 0 },
        copies: { label: i18n.t('1serving'), value: 1 }
    },
    {
        orderChannel: 1, //  online
        type: { label: i18n.t('autoPrint'), value: 0 },
        copies: { label: i18n.t('1serving'), value: 1 }
    },
    {
        orderChannel: 8, //  third
        type: { label: i18n.t('autoPrint'), value: 0 },
        copies: { label: i18n.t('1serving'), value: 1 }
    }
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
    { label: i18n.t('notPrint'), value: 0 },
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
export const orderInfoOptions = [
    { label: i18n.t('number'), value: 'orderSort' },
    { label: i18n.t('orderType'), value: 'orderType' },
    { label: i18n.t('orderChannel_2'), value: 'channel' },
    { label: i18n.t('foodCode'), value: 'ticketNum' },
    { label: i18n.t('timeofOrder'), value: 'createTime' },
    { label: i18n.t('server'), value: 'server' },
    { label: i18n.t('diningTable'), value: 'table' },
    { label: i18n.t('customersNumber'), value: 'customers' },
    { label: i18n.t('kioskDeviceName'), value: 'deviceName' }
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
    { label: i18n.t('customerPickupTime'), value: 'mealPickupTime' },
    //配送距离
    { label: i18n.t('deliveryDistance'), value: 'deliveryDistance' }
];
//餐品信息
export const mealOptions = [
    { label: i18n.t('mealsNumber'), value: 'quantity' },
    { label: i18n.t('mealName'), value: 'mealName' },
    { label: i18n.t('mealTotalPrice'), value: 'mealPrice' },
    //单品折扣
    { label: i18n.t('itemDiscount'), value: 'itemDiscount' },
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
    //整单折扣
    { label: i18n.t('overallDiscount'), value: 'overallDiscount' },
    { label: i18n.t('tax'), value: 'tax' },
    { label: i18n.t('tipGratuity'), value: 'tip' },
    { label: i18n.t('displayNamePopover'), value: 'transactionFee' },
    { label: i18n.t('convFee'), value: 'convFee' },
    { label: i18n.t('package'), value: 'boxFee' },
    { label: i18n.t('serviceCharge'), value: 'serviceFee' },
    { label: i18n.t('deliveryFee'), value: 'deliveryFee' },
    { label: i18n.t('total'), value: 'subTotal' },
    //刷卡价
    { label: i18n.t('ticketCardPrice'), value: 'cardPrice' },
    //现金价
    { label: i18n.t('ticketCashPrice'), value: 'cashPrice' }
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
//打印速度
export function speedOptions() {
    return [
        //1k数据等待200ms
        { id: 1, label: 'Max', data: 0, time: 0 },
        { id: 2, label: '5cm/s', data: 5, time: 200 },
        { id: 3, label: '10cm/s', data: 10, time: 200 },
        { id: 4, label: '15cm/s', data: 15, time: 200 },
        { id: 5, label: '20cm/s', data: 20, time: 200 },
        { id: 6, label: '25cm/s', data: 25, time: 200 },
        { id: 7, label: '30cm/s', data: 30, time: 200 },
        { id: 8, label: '50cm/s', data: 20, time: 0 }
    ];
}
//付款方式
export function paymentMethod() {
    return [
        { label: i18n.t('all'), value: 0 },
        { label: i18n.t('cardSwipe'), value: 1 },
        { label: i18n.t('nonSwipe'), value: 2 }
    ];
}

//打印机连接方式
export function printerConnectionMethodOption() {
    return [
        //网络打印机
        { label: i18n.t('networkPrinter'), value: 1 },
        //内置打印机
        { label: i18n.t('builtInPrinter'), value: 2 }
    ];
}
//打印机类型
export function printerTypeOption() {
    return [
        //前台打印机
        { label: i18n.t('frontDeskPrinter'), value: 1 },
        //厨房打印机
        { label: i18n.t('kitchenPrinter'), value: 2 },
        //标签打印机
        { label: i18n.t('labelPrinter'), value: 3 }
    ];
}
//打印尺寸
export function printerSizeOptions() {
    return [{ label: "3 1/8'' X 230'" }];
}
//小票打印
export function labelSizeOptions() {
    return [
        {
            label: "2 1/4'' X 2''",
            width: 57,
            height: 51,
            widthPX: 410,
            heightPX: 400
        }
    ];
}
//星星的样式
export function starStyleOptions() {
    return [
        { label: 'Stars', value: 1 },
        { label: 'Star border', value: 2 },
        { label: 'Heart', value: 3 },
        { label: 'Star Corner', value: 4 }
        // { label: 'Double line', value: 5 },
        // { label: 'Square', value: 6 }
    ];
}
//税的设置
export function taxRateOptions() {
    return [
        { label: i18n.t('showTaxRate'), value: 1 },
        { label: i18n.t('hideTaxRate'), value: 0 }
    ];
}
