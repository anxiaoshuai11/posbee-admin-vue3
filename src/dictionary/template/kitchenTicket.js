export const kitchenTicket = {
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
        size_1: 16,
        size_2: 28,
        default_size_1: 16,
        default_size_2: 28,
        all_slider: 50,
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
        size_1: 16,
        size_2: 28,
        zh_hans_size_1: 16,
        zh_hans_size_2: 28,
        en_size_1: 16,
        en_size_2: 28,
        //根据语言动态赋值
        default_size_1: 16,
        default_size_2: 28,
        zh_hans_default_size_1: 16,
        zh_hans_default_size_2: 28,
        en_default_size_1: 16,
        en_default_size_2: 28,
        all_slider: 50
    },
    user: {
        type: 'user',
        showPart: false,
        userName: false,
        address: false,
        mobile: false,
        size_1: 20,
        default_size_1: 20,
        all_slider: 50
    },
    meal: {
        type: 'meal',
        showPart: true,
        quantity: true,
        mealName: true,
        mealPrice: false,
        note: false,
        partingLine: false,
        size_1: 16,
        size_2: 20,
        zh_hans_size_1: 16,
        zh_hans_size_2: 20,
        en_size_1: 16,
        en_size_2: 20,
        //根据语言动态赋值
        default_size_1: 16,
        default_size_2: 20,
        zh_hans_default_size_1: 16,
        zh_hans_default_size_2: 20,
        en_default_size_1: 16,
        en_default_size_2: 20,
        all_slider: 50
    },
    note: {
        type: 'note',
        orderNote: true,
        size_1: 20,
        default_size_1: 20,
        all_slider: 50
    },
    expense: {
        type: 'expense',
        showPart: false,
        //积分低现
        discountAmount: false,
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
        size_1: 16,
        size_2: 20,
        zh_hans_size_1: 16,
        zh_hans_size_2: 20,
        en_size_1: 16,
        en_size_2: 20,
        default_size_1: 16,
        default_size_2: 20,
        zh_hans_default_size_1: 16,
        zh_hans_default_size_2: 20,
        en_default_size_1: 16,
        en_default_size_2: 20,

        all_slider: 50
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
        size_1: 16,
        default_size_1: 16,
        all_slider: 50
    },
    footer: {
        type: 'footer',
        ticketImage: false,
        imageInstructions: '扫描二维码下载App 官网地址：http://POSBEE.com',
        imageUrl: null,
        bottomText: false,
        bottomTextInstructions: 'To provide customers with more newer, fresher and higher quality delicious experiences.',

        //打印时间
        printerTime: true,
        //打印机名称
        printerName: false,
        //就餐方式
        orderType: true,

        size_1: 16,
        size_2: 20,
        default_size_1: 16,
        default_size_2: 20,

        //底部文案
        bottomBlank: 0,
        all_slider: 50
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
