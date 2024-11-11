//订单打印模板
export function transactionTicket() {
    return {
        other: {
            type: 'other',
            font: 'default',
            slider_all: 50,
            topBlank: 0,
            bottomBlank: 0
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
            size_2_0: 25,
            default_size_1_0: 16,
            default_size_2_0: 25,
            slider_0: 50,
            lineSpacing: 3
        },
        order: {
            type: 'order',
            showPart: true,
            //订单号（20241104新增）
            orderSort: true,
            //取餐码（20241104新增）
            ticketNum: true,
            //订单类型（20241104新增）
            orderType: true,
            //下单渠道（20241104新增）
            channel: true,
            //下单时间（20241104新增）
            createTime: true,
            //服务员（20241104新增）
            server: true,
            //桌台（20241104新增）
            table: true,
            //顾客人数（20241104新增）
            customers: true,

            size_1_0: 16,
            size_2_0: 23,
            default_size_1_0: 16,
            default_size_2_0: 23,
            slider_0: 50,
            lineSpacing: 3
        },
        //交易ID
        tranId: {
            type: 'tranId',
            showPart: true,
            size_1_0: 16,
            default_size_1_0: 16,
            slider_0: 50,
            lineSpacing: 3
        },
        tranTime: {
            type: 'tranTime',
            showPart: true,
            size_1_0: 16,
            default_size_1_0: 16,
            slider_0: 50,
            lineSpacing: 3
        },
        tranPayMethod: {
            type: 'tranPayMethod',
            showPart: true,
            size_1_0: 16,
            default_size_1_0: 16,
            slider_0: 50,
            lineSpacing: 3
        },
        tranAmount: {
            type: 'tranAmount',
            showPart: true,
            size_1_0: 16,
            default_size_1_0: 16,
            slider_0: 50,
            lineSpacing: 3
        },
        //小费信息
        tipInfo: {
            type: 'tipInfo',
            showPart: true,
            size_1_0: 16,
            default_size_1_0: 16,
            slider_0: 50,
            lineSpacing: 3
        },
        footer: {
            type: 'footer',
            merchantCopy: true,
            customerCopy: true,
            //底部文案
            bottomText: true,
            bottomTextInstructions: 'I AGREE TO PAY THE ABOVE TOTAL AMOUNT ACCORDING TO CARD ISSUER AGREEMENT.',
            //交易类型
            tradingType: true,
            printerTime: true,
            printerName: true,
            slider_0: 50,
            size_1_0: 16,
            default_size_1_0: 16,
            lineSpacing: 3
        }
    };
}
export const forReceiptImageOptions = {
    checked: true,
    instructions: null,
    imageUrl: null
};
export const forBottomTextOptions = {
    checked: true,
    instructions: 'To provide customers with more newer, fresher and higher quality delicious experiences.'
};
export const forPrintedOptions = {
    printerTime: true,
    printerName: true
};
