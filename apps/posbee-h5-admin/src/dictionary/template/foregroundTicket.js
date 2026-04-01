//前台打印模板
export function foregroundTicket() {
    return {
        other: {
            type: 'other',
            font: 'default',
            showMealPrice0: true,
            slider_all: 50,
            //2024-12-23之后，将会替代slider_all字段，slider_all将废弃
            slider_0: 50
        },
        merchant: {
            type: 'merchant',
            //是否显示门店信息
            showPart: true,
            logo: false,
            name: true,
            address: true,
            mobile: true,
            size_1_0: 16,
            size_2_0: 25,
            default_size_1_0: 16,
            default_size_2_0: 25,
            slider_0: 50,
            topBlank: 0,
            lineSpacing: 3
        },
        order: {
            type: 'order',
            showPart: true,
            //订单号（2024/11/20开始废弃，新增orderSort模块）
            orderSort: true,
            //取餐码（2024/11/20开始废弃，新增ticketNum模块）
            ticketNum: true,
            //订单类型（2024/11/20开始废弃，新增orderType模块）
            orderType: true,
            //下单渠道（2024/11/20开始废弃，新增channel模块）
            channel: true,
            //下单时间（2024/11/20开始废弃，新增createTime模块）
            createTime: true,
            //服务员（2024/11/20开始废弃，新增server模块）
            server: true,
            //桌台（2024/11/20开始废弃，新增tableInfo模块）
            table: true,
            //顾客人数（2024/11/20开始废弃，新增tableInfo模块）
            customers: true,

            size_1_0: 16,
            size_2_0: 28,

            default_size_1_0: 16,
            default_size_2_0: 28,

            slider_0: 50,
            lineSpacing: 3
        },
        //订单号
        orderSort: {
            type: 'orderSort',
            showPart: true,
            size_2_0: 28,
            default_size_2_0: 28,
            slider_0: 50,
            lineSpacing: 3
        },
        //取餐码
        ticketNum: {
            type: 'ticketNum',
            showPart: true,
            size_2_0: 28,
            default_size_2_0: 28,
            slider_0: 50,
            lineSpacing: 3
        },
        //订单类型(station) 20250616
        orderType: {
            type: 'orderType',
            showPart: true,
            size_2_0: 28,
            default_size_2_0: 28,
            slider_0: 50,
            lineSpacing: 3
        },
        //下单渠道(station)
        channel: {
            type: 'channel',
            showPart: true,
            size_1_0: 16,
            size_2_0: 28,
            default_size_1_0: 16,
            default_size_2_0: 28,
            slider_0: 50,
            lineSpacing: 3
        },
        //online order 和三方外卖 20250616 新增
        ooOrderType: {
            type: 'ooOrderType',
            showPart: true,
            size_2_0: 28,
            default_size_2_0: 28,
            slider_0: 50,
            lineSpacing: 3
        },
        //online order 和三方外卖 20250616 新增
        ooChannel: {
            type: 'ooChannel',
            showPart: true,
            size_1_0: 16,
            size_2_0: 28,
            default_size_1_0: 16,
            default_size_2_0: 28,
            slider_0: 50,
            lineSpacing: 3
        },
        //下单时间
        createTime: {
            type: 'createTime',
            showPart: true,
            size_1_0: 16,
            default_size_1_0: 16,
            slider_0: 50,
            lineSpacing: 3
        },
        //服务员
        server: {
            type: 'server',
            showPart: true,
            size_1_0: 16,
            default_size_1_0: 16,
            slider_0: 50,
            lineSpacing: 3
        },
        //桌台和顾客人数
        tableInfo: {
            type: 'tableInfo',
            showPart: true,
            table: true,
            customers: true,
            size_2_0: 28,
            default_size_2_0: 28,
            slider_0: 50,
            lineSpacing: 3
        },
        //Kiosk设备名称
        deviceName: {
            type: 'deviceName',
            showPart: false,
            size_1_0: 28,
            default_size_1_0: 28,
            slider_0: 50,
            lineSpacing: 3
        },
        //Kiosk号码牌
        orderLocator: {
            type: 'orderLocator',
            showPart: false,
            size_1_0: 16,
            size_2_0: 28,
            default_size_1_0: 16,
            default_size_2_0: 28,
            slider_0: 50,
            lineSpacing: 3
        },
        user: {
            type: 'user',
            showPart: true,
            userName: true,
            address: true,
            mobile: true,
            mealPickupTime: true,
            //配送距离
            deliveryDistance: false,

            size_1_0: 20,
            default_size_1_0: 20,
            size_2_0: 20,
            default_size_2_0: 20,
            slider_0: 50,
            lineSpacing: 3
        },
        meal: {
            type: 'meal',
            showPart: true,
            quantity: true,
            mealName: true,
            mealPrice: true,
            note: true,
            partingLine: false,
            //单品折扣(20241105新增)
            itemDiscount: true,
            sortList: ['note', 'modifier'],
            //菜品数量样式(20251218新增)
            mealQuantityStyle: 1,
            //Modifier数量样式(20251218新增)
            modifierQuantityStyle: 1,
            //多语言时是否分别显示数量(20251218新增)
            showMealQuantityByLanguage: false,
            //始终显示数量(20251218新增)
            showModifierQuantity: 1,

            size_1_0: 16,
            size_2_0: 20,
            note_size: 16,
            default_note_size: 16,

            default_size_1_0: 16,
            default_size_2_0: 20,

            slider_0: 50,
            slider_note_0: 50,
            lineSpacing: 3
        },
        cutlery: {
            type: 'cutlery',
            showPart: false,
            size_1_0: 20,
            default_size_1_0: 20,
            slider_0: 50,
            lineSpacing: 3
        },
        note: {
            type: 'note',
            orderNote: true,
            size_1_0: 20,
            default_size_1_0: 20,
            slider_0: 50,
            lineSpacing: 3
        },
        expense: {
            type: 'expense',
            showPart: true,
            discountAmount: true,
            couponDiscountPrice: true,
            smallTotal: true,
            subTotal: true,
            tax: true,
            tip: true,
            transactionFee: true,
            convFee: true,
            boxFee: true,
            //服务费
            serviceFee: true,
            deliveryFee: true,
            //⚠️20251213起废弃，拆封成两个字段cardPrice，cashPrice
            //注意：station 历史版本：只要cardPrice，cashPrice一个选中，cardCashPrice就要选中
            cardCashPrice: true,
            //刷卡价
            cardPrice: true,
            //现金价
            cashPrice: true,
            //整单折扣(20241105新增)
            overallDiscount: true,
            //是否显示税率，默认为1，显示税率,0不显示税率
            taxRate: 1,
            size_1_0: 16,
            size_2_0: 20,

            default_size_1_0: 16,
            default_size_2_0: 20,

            slider_0: 50,
            lineSpacing: 3
        },
        pay: {
            type: 'pay',
            showPart: true,
            payStatus: true,
            payType: true,
            //(该字段废弃，已拆分成trading和tipSuggestions模块)
            tipSuggestions: true,
            // //交易20241113
            //兼容v3.1.28之前的版本
            orderSn: true,
            size_1_0: 16,
            size_2_0: 20,
            default_size_1_0: 16,
            default_size_2_0: 20,
            slider_0: 50,
            lineSpacing: 3
        },
        //交易信息20241114新增
        trading: {
            type: 'trading',
            showPart: true,
            size_1_0: 16,
            default_size_1_0: 16,
            slider_0: 50,
            lineSpacing: 3
        },
        //小费信息20241113新增
        tipSuggestions: {
            type: 'tipSuggestions',
            showPart: true,
            size_1_0: 16,
            size_2_0: 20,
            default_size_1_0: 16,
            default_size_2_0: 20,
            slider_0: 50,
            lineSpacing: 3
        },
        //扫码评价（该模块20251218改成显示营销二维码）
        review: {
            type: 'review',
            showPart: false,
            //二维码类型，默认值为空， 1-->扫码评价 2-->扫码获取积分 3-->扫码获取积分并评价（20251218新增）
            qrcodeType: null,
            size_1_0: 28,
            default_size_1_0: 28,
            slider_0: 50,
            lineSpacing: 3,
            //星星的样式
            starStyle: 1,
            //qrcodeType为1，文案：Scan and Review us Online
            //qrcodeType为2，3，文案：Scan and Get Your Rewards!
            text: 'Scan and Review us Online'
        },
        footer: {
            type: 'footer',
            //底部图片
            ticketImage: true,
            //底部图片文案
            imageInstructions: null,
            imageUrl: null,
            //图片大小控制 20251210
            imagePercent: 100,
            //底部描述
            bottomText: true,
            bottomTextInstructions: 'To provide customers with more newer, fresher and higher quality delicious experiences.',

            printerTime: true,
            printerName: true,

            customerCopy: false,
            merchantCopy: false,
            checkOut: true,
            orderSn: true,
            barCode: false,

            size_1_0: 16,
            size_2_0: 20,
            size_3_0: 14,
            size_4_0: 24,
            default_size_1_0: 16,
            default_size_2_0: 20,
            default_size_3_0: 14,
            default_size_4_0: 24,

            bottomBlank: 0,
            slider_0: 50,
            lineSpacing: 3
        }
    };
}

export const forPrintedOptions = {
    printerTime: true,
    printerName: true
};

//初始化基础配置数据
export function foregroundSettingInit() {
    return {
        type: 1,
        dingStyleIds: [1, 3, 2, 4, 12],
        extendJson: {
            cueTone: {
                label: 'No sound notification',
                value: 0
            },
            type: 1,
            printSize: {
                label: "3 1/8'' X 230'"
            },
            printSpeed: {
                id: 1,
                label: 'Max',
                data: 0,
                time: 0
            },
            returnOrder: 1,
            returnOrderMenuPrint: false,
            orderChannels: [2, 1, 8, 3],
            printSetting: [
                { orderChannel: 2, type: 0, copies: 1 },
                { orderChannel: 3, type: 0, copies: 1 },
                { orderChannel: 1, type: 0, copies: 1 },
                { orderChannel: 8, type: 0, copies: 1 }
            ],
            printMoment: 1,
            copies: {
                label: '1 copy',
                value: 1
            },
            orderOnlinePrinter: true,
            printed: {
                printerTime: true,
                printerName: true
            }
        },
        //动态填充
        languageIds: null,
        //动态填充
        merchantId: null,
        name: '',
        printerType: null,
        ticketConfig: foregroundTicket()
    };
}
