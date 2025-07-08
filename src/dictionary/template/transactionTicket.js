//订单打印模板
import { foregroundTicket } from './foregroundTicket';

export function transactionTicket() {
    return {
        other: {
            type: 'other',
            font: 'default',
            slider_all: 50,
            topBlank: 0,
            bottomBlank: 0,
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
            //给已付金额和未付金额使用
            size_2_0: 20,
            default_size_1_0: 16,
            default_size_2_0: 20,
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
        extraTip: {
            type: 'extraTip',
            showPart: true,
            size_1_0: 16,
            default_size_1_0: 16,
            slider_0: 50,
            lineSpacing: 3
        },
        signatureArea: {
            type: 'signatureArea',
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
            bottomText: false,
            bottomTextInstructions: '',
            //交易类型
            tradingType: true,
            printerTime: true,
            printerName: true,
            slider_0: 50,
            size_1_0: 16,
            size_4_0: 24,
            default_size_1_0: 16,
            default_size_4_0: 24,
            lineSpacing: 3
        }
    };
}

export const forPrintedOptions = {
    printerTime: true,
    printerName: true
};

//初始化基础配置数据
export function transactionSettingInit() {
    return {
        type: 4,
        dingStyleIds: [1, 3, 2, 4, 12],
        extendJson: {
            cueTone: {
                label: 'No sound notification',
                value: 0
            },
            type: 4,
            copies: {
                label: '1 copy',
                value: 1
            },
            printSize: {
                label: "3 1/8'' X 230'"
            },
            printSpeed: {
                id: 1,
                label: 'Max',
                data: 0,
                time: 0
            },
            paymentMethod: {
                label: 'Card swipe',
                value: 1
            }
        },
        //动态填充
        languageIds: null,
        //动态填充
        merchantId: null,
        name: '',
        printerType: null,
        ticketConfig: transactionTicket()
    };
}
