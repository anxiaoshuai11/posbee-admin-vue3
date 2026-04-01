export function kitchenTicket() {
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
            showPart: false,
            logo: false,
            name: false,
            address: false,
            mobile: false,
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
            //订单号
            orderSort: true,
            //取餐码
            ticketNum: true,
            //订单类型
            orderType: true,
            //下单渠道
            channel: true,
            //下单时间
            createTime: true,
            //服务员（20241104新增）
            server: true,
            //桌台（20241104新增）
            table: true,
            //顾客人数（20241104新增）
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
        //订单类型
        orderType: {
            type: 'orderType',
            showPart: true,
            size_2_0: 28,
            default_size_2_0: 28,
            slider_0: 50,
            lineSpacing: 3
        },
        //下单渠道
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
            showPart: false,
            userName: false,
            address: false,
            mobile: false,
            mealPickupTime: false,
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
            mealPrice: false,
            note: true,
            partingLine: false,
            //菜品序号(20250905紧急需求)
            separatorNumber: false,
            //单品折扣(20241105新增)
            itemDiscount: false,
            //modifier单价
            modifierPrice: true,
            sortList: ['note', 'modifier'],
            //特殊要求20241213
            specialRequirements: 0,
            //modifier样式20241213
            modifierStyles: 0,
            //菜品数量样式(20251218新增)
            mealQuantityStyle: 1,
            //Modifier数量样式(20251218新增)
            modifierQuantityStyle: 1,
            //多语言时是否分别显示数量(20251218新增)
            showMealQuantityByLanguage: false,
            //始终显示数量(20251218新增)
            showModifierQuantity: 1,

            size_1_0: 24,
            size_2_0: 28,
            note_size: 24,
            default_note_size: 24,

            default_size_1_0: 24,
            default_size_2_0: 28,

            slider_0: 50,
            slider_note_0: 50,
            lineSpacing: 3
        },
        //数量合计(2024/11/21新增)
        totalItems: {
            type: 'totalItems',
            showPart: true,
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
            showPart: false,
            discountAmount: false,
            couponDiscountPrice: false,
            smallTotal: false,
            subTotal: false,
            tax: false,
            tip: false,
            transactionFee: false,
            convFee: false,
            boxFee: false,
            serviceFee: false,
            deliveryFee: false,
            //⚠️20251213起废弃，拆封成两个字段cardPrice，cashPrice
            //注意：station 历史版本：只要cardPrice，cashPrice一个选中，cardCashPrice就要选中
            cardCashPrice: false,
            //刷卡价
            cardPrice: false,
            //现金价
            cashPrice: false,
            //整单折扣(20241105新增)
            overallDiscount: false,
            //是否显示税率，默认为1显示税率,0不显示税率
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
            showPart: false,
            payStatus: false,
            payType: false,
            //(该字段废弃，已拆分成trading和tipSuggestions模块)
            tipSuggestions: false,
            //兼容v3.1.28之前的版本
            orderSn: false,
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
            showPart: false,
            size_1_0: 16,
            default_size_1_0: 16,
            slider_0: 50,
            lineSpacing: 3
        },
        //新增加小费信息20241113
        tipSuggestions: {
            type: 'tipSuggestions',
            showPart: false,
            size_1_0: 16,
            size_2_0: 20,
            default_size_1_0: 16,
            default_size_2_0: 20,
            slider_0: 50,
            lineSpacing: 3
        },
        //扫码评价
        review: {
            type: 'review',
            showPart: false,
            //二维码类型，1-->扫码评价 2-->扫码获取积分 3-->扫码获取积分并评价（20251218新增）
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
            ticketImage: false,
            //底部图片文案
            imageInstructions: null,
            imageUrl: null,
            //图片大小控制 20251210
            imagePercent: 100,
            //底部描述
            bottomText: false,
            bottomTextInstructions: 'To provide customers with more newer, fresher and higher quality delicious experiences.',

            printerTime: true,
            //v3.1.28（20240902）版本之后，这个字段单独一个模块
            printerName: true,

            customerCopy: false,
            merchantCopy: false,
            checkOut: false,
            orderSn: false,
            barCode: false,
            //后厨多一个就餐方式
            orderType: true,

            size_1_0: 16,
            size_2_0: 20,
            size_3_0: 14,
            //size_4_0有多语言
            size_4_0: 24,
            default_size_1_0: 16,
            default_size_2_0: 20,
            default_size_3_0: 14,
            default_size_4_0: 24,

            bottomBlank: 0,
            slider_0: 50,
            lineSpacing: 3
        },
        //方案名称
        printName: {
            type: 'printName',
            showPart: true,
            size_1_0: 20,
            default_size_1_0: 20,
            lineSpacing: 3,
            slider_0: 50
        }
    };
}

export const kitPrintedOptions = {
    printerTime: true,
    printerName: false,
    orderType: true
};
//初始化基础配置数据
export function kitchenSettingInit() {
    return {
        type: 2,
        dingStyleIds: [1, 3, 2, 4, 12],
        extendJson: {
            cueTone: {
                label: 'No sound notification',
                value: 0
            },
            type: 2,
            printSize: {
                label: "3 1/8'' X 230'"
            },
            printSpeed: {
                id: 1,
                label: 'Max',
                data: 0,
                time: 0
            },
            copies: {
                label: '1 copy',
                value: 1
            },
            printMethod: 1,
            returnMenu: 1,
            isPrintReferences: false,
            printed: {
                printerTime: true,
                printerName: false,
                orderType: true
            }
        },
        //动态填充
        languageIds: null,
        //动态填充
        merchantId: null,
        name: '',
        printerType: null,
        ticketConfig: kitchenTicket()
    };
}
