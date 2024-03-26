export function kitchenTicket () {
    return {
        other: {
            font: 'default',
            //餐品价格为0
            showMealPrice0: true
        },
        merchant: {
            type: 'merchant',
            //是否显示门店信息
            showPart: false,
            logo: false,
            name: false,
            address: false,
            mobile: false,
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
            showPart: false,
            userName: false,
            address: false,
            mobile: false,
            mealPickupTime: false,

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
            mealPrice: false,
            note: true,
            partingLine: false,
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
            showPart: false,
            //积分低现
            discountAmount: false,
            couponDiscountPrice: false,
            //小计
            smallTotal: false,
            //总计
            subTotal: false,
            tax: false,
            tip: false,
            //信用卡手续费
            transactionFee: false,
            //平台费
            convFee: false,
            //打包费
            boxFee: false,
            //配送费
            deliveryFee: false,
            cardCashPrice: false,
            size_1_0: 16,
            size_2_0: 20,

            default_size_1_0: 16,
            default_size_2_0: 20,

            slider_0: 50
        },
        pay: {
            type: 'pay',
            showPart: false,
            //订单号
            orderSn: false,
            //支付状态
            payStatus: false,
            //支付方式
            payType: false,
            barCode: false,
            size_1_0: 16,
            default_size_1_0: 16,
            slider_0: 50
        },
        footer: {
            type: 'footer',
            ticketImage: false,
            imageInstructions: "扫描二维码下载App 官网地址：http://POSBEE.com",
            imageUrl: null,
            bottomText: false,
            bottomTextInstructions: 'To provide customers with more newer, fresher and higher quality delicious experiences.',

            //打印时间
            printerTime: true,
            //打印机名称
            printerName: false,
            //就餐方式
            orderType: true,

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
export const kitReceiptImageOptions = {
    checked: false,
    instructions: null,
    imageUrl: null
}
//底部文案
export const kitBottomTextOptions = {
    checked: false,
    instructions: null
}
export const kitPrintedOptions = {
    //打印时间
    printerTime: true,
    //打印机名称
    printerName: false,
    //就餐方式
    orderType: true
}
