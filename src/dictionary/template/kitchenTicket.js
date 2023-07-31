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
        orderNum: false,
        //店名
        nameSize: 28,
        //地址
        addressSize: 16,
        mobileSize: 16,
        //默认字体大小
        defaultSize_1: 28,
        defaultSize_2: 16,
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
        //订单序号
        orderSortSize: 28,
        ticketNumSize: 28,
        orderTypeSize: 28,
        zh_hans_channelSize: 16,
        en_channelSize: 16,
        createTimeSize: 16,

        defaultSize_1: 28,
        defaultSize_2: 16,
        all_slider: 50
    },
    user: {
        type: 'user',
        showPart: false,
        userName: false,
        address: false,
        mobile: false,
        userNameSize: 20,
        mobileSize: 20,
        addressSize: 20,
        defaultSize_1: 20,
        all_slider: 50
    },
    meal: {
        type: 'meal',
        showPart: true,
        quantity: true,
        mealName: true,
        mealPrice: false,
        note: true,
        partingLine: true,
        quantitySize: 20,
        en_mealNameSize: 20,
        zh_hans_mealNameSize: 20,
        mealPriceSize: 20,
        //规格
        specSize: 16,
        noteSize: 16,

        defaultSize_1: 20,
        defaultSize_2: 16,
        all_slider: 50
    },
    note: {
        type: 'note',
        orderNote: true,
        orderNoteSize: 20,
        defaultSize_1: 20,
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
        subtotal: false,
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
        priceSize: 16,
        totalPriceSize: 20,
        en_discountAmountSize: 16,
        zh_hans_discountAmountSize: 16,
        en_smallTotalSize: 16,
        zh_hans_smallTotalSize: 16,
        en_subtotalSize: 16,
        zh_hans_subtotalSize: 16,
        en_taxSize: 16,
        // zh_hans_taxSize: 16,
        en_tipSize: 16,
        zh_hans_tipSize: 16,
        en_transactionFeeSize: 16,
        zh_hans_transactionFeeSize: 16,
        en_convFeeSize: 16,
        zh_hans_convFeeSize: 16,
        en_boxFeeSize: 16,
        zh_hans_boxFeeSize: 16,
        en_deliveryFeeSize: 16,
        zh_hans_deliveryFeeSize: 16,

        defaultSize_1: 16,
        defaultSize_2: 20,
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
        orderSnSize: 16,
        payStatusSize: 16,
        payTypeSize: 16,

        defaultSize_1: 16,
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
        printerName: true,
        //就餐方式
        orderType: true,

        imageInstructionsSize: 16,
        printerSize: 16,
        bottomTextInstructionsSize: 24,

        defaultSize_1: 24,
        defaultSize_2: 16,
        //底部文案
        bottomBlank: 0,
        all_slider: 50
    }
}
