export function kitchenTicket() {
    return {
        other: {
            font: 'default',
            showMealPrice0: true,
            slider_all: 50,
            //行间距
            lineSpacing: 3
        },
        merchant: {
            type: 'merchant',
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
            topBlank: 0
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
            size_2_0: 28,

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
            note_size: 16,
            default_note_size: 16,

            default_size_1_0: 16,
            default_size_2_0: 20,

            slider_0: 50,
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

            slider_0: 50
        },
        pay: {
            type: 'pay',
            showPart: false,
            orderSn: false,
            payStatus: false,
            payType: false,
            barCode: false,
            tipSuggestions: false,
            size_1_0: 16,
            size_2_0: 20,
            default_size_1_0: 16,
            slider_0: 50
        },
        footer: {
            type: 'footer',
            ticketImage: false,
            imageInstructions: '扫描二维码下载App 官网地址：http://POSBEE.com',
            imageUrl: null,
            bottomText: false,
            bottomTextInstructions: 'To provide customers with more newer, fresher and higher quality delicious experiences.',

            printerTime: true,
            printerName: false,
            orderType: true,

            customerCopy: false,
            merchantCopy: false,
            checkOut: false,

            size_1_0: 16,
            size_2_0: 20,
            default_size_1_0: 16,
            default_size_2_0: 20,

            bottomBlank: 0,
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
