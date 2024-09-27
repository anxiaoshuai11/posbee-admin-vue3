export function kitchenTicket() {
    return {
        other: {
            type: 'other',
            font: 'default',
            showMealPrice0: true,
            slider_all: 50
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
            orderSort: true,
            ticketNum: true,
            orderType: true,
            channel: true,
            createTime: true,

            size_1_0: 16,
            size_2_0: 23,

            default_size_1_0: 16,
            default_size_2_0: 23,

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
            sortList: ['note', 'modifier'],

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
            cardCashPrice: false,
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
        footer: {
            type: 'footer',
            //底部图片
            ticketImage: false,
            //底部图片文案
            imageInstructions: null,
            imageUrl: null,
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
            default_size_1_0: 16,
            default_size_2_0: 20,
            default_size_3_0: 14,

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
export const kitReceiptImageOptions = {
    checked: false,
    instructions: null,
    imageUrl: null
};
export const kitBottomTextOptions = {
    checked: false,
    instructions: null
};
export const kitPrintedOptions = {
    printerTime: true,
    printerName: false,
    orderType: true
};
