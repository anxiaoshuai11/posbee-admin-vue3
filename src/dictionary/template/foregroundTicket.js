//前台打印模板

export const foregroundTicket = {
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
        showPart: true,
        userName: true,
        address: true,
        mobile: true,

        size_1: 20,
        default_size_1: 20,
        all_slider: 50
    },
    meal: {
        type: 'meal',
        showPart: true,
        quantity: true,
        mealName: true,
        mealPrice: true,
        note: true,
        partingLine: true,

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
        showPart: true,
        //积分低现
        discountAmount: true,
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
        showPart: true,
        //订单号
        orderSn: true,
        //支付状态
        payStatus: true,
        //支付方式
        payType: true,
        barCode: true,

        size_1: 16,
        default_size_1: 16,
        all_slider: 50
    },
    footer: {
        type: 'footer',
        ticketImage: true,
        imageInstructions: '扫描二维码下载App 官网地址：http://POSBEE.com',
        imageUrl: null,
        bottomText: true,
        bottomTextInstructions: 'To provide customers with more newer, fresher and higher quality delicious experiences.',

        //打印时间
        printerTime: true,
        //打印机名称
        printerName: true,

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
export const forReceiptImageOptions = {
    checked: true,
    instructions: '扫描二维码下载App 官网地址：http://POSBEE.com',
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
