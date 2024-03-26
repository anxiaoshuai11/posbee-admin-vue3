//前台打印模板
import i18n from '@/libs/i18n'
export function foregroundTicket() {
   return {
       other: {
           font: 'default',
           //餐品价格为0
           showMealPrice0: true
       },
       merchant: {
           type: 'merchant',
           //是否显示门店信息
           showPart: true,
           logo: true,
           name: true,
           address: true,
           mobile: true,
           size_1_0: 16,
           size_2_0: 28,
           default_size_1_0: 16,
           default_size_2_0: 28,
           slider_0: 50,
           //顶部留白
           topBlank: 0
       },
       order: {
           type: 'order',
           showPart: true,
           orderSort: true,
           ticketNum: true,
           orderType: true,
           //点餐渠道
           channel: true,
           createTime: true,

           size_1_0: 16,
           size_2_0: 28,

           //根据语言动态赋值
           default_size_1_0: 16,
           default_size_2_0: 28,

           slider_0: 50
       },
       user: {
           type: 'user',
           showPart: true,
           userName: true,
           address: true,
           mobile: true,
           mealPickupTime: true,

           size_1_0: 20,
           default_size_1_0: 20,
           size_2_0: 24,
           default_size_2_0: 24,
           slider_0: 50
       },
       meal: {
           type: 'meal',
           showPart: true,
           quantity: true,
           mealName: true,
           mealPrice: true,
           note: true,
           partingLine: true,
           sortList: ['note', 'modifier'],

           size_1_0: 16,
           size_2_0: 20,
           //单品备注支持单独调整字号
           note_size: 16,
           default_note_size: 16,

           //根据语言动态赋值
           default_size_1_0: 16,
           default_size_2_0: 20,

           slider_0: 50,
           //单独给note设置一个
           slider_note_0: 50
       },
       note: {
           type: 'note',
           orderNote: true,
           size_1_0: 20,
           default_size_1_0: 20,
           slider_0: 50
       },
       expense: {
           type: 'expense',
           showPart: true,
           //积分低现
           discountAmount: true,
           couponDiscountPrice: true,
           //小计
           smallTotal: true,
           //总计
           subTotal: true,
           tax: true,
           tip: true,
           //信用卡手续费
           transactionFee: true,
           //平台费
           convFee: true,
           //打包费
           boxFee: true,
           //配送费
           deliveryFee: true,
           //刷卡价&现金价
           cardCashPrice: true,
           size_1_0: 16,
           size_2_0: 20,

           default_size_1_0: 16,
           default_size_2_0: 20,

           slider_0: 50
       },
       pay: {
           type: 'pay',
           showPart: true,
           //订单号
           orderSn: true,
           //支付状态
           payStatus: true,
           //支付方式
           payType: true,
           barCode: true,

           size_1_0: 16,
           default_size_1_0: 16,
           slider_0: 50
       },
       footer: {
           type: 'footer',
           ticketImage: true,
           imageInstructions: null,
           imageUrl: null,
           bottomText: true,
           bottomTextInstructions: 'To provide customers with more newer, fresher and higher quality delicious experiences.',

           //打印时间
           printerTime: true,
           //打印机名称
           printerName: true,

           size_1_0: 16,
           size_2_0: 20,
           default_size_1_0: 16,
           default_size_2_0: 20,

           //底部文案
           bottomBlank: 0,
           slider_0: 50
       }
   }
}
//小票图片
export const forReceiptImageOptions = {
    checked: true,
    instructions: null,
    imageUrl: null
}
//底部文案
export const forBottomTextOptions = {
    checked: true,
    instructions: 'To provide customers with more newer, fresher and higher quality delicious experiences.'
}
export const forPrintedOptions = {
    //打印时间
    printerTime: true,
    //打印机名称
    printerName: true,
}
