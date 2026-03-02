export function labelTicket() {
    return {
        other: {
            type: 'other',
            slider_all: 50,
            topBlank: 0,
            //2024-12-23之后，将会替代slider_all字段，slider_all将废弃
            slider_0: 50
        },
        merchantName: {
            type: 'merchantName',
            showPart: true,
            size_1_0: 16,
            default_size_1_0: 16,
            slider_0: 50,
            lineSpacing: 1,
            bold: 700
        },
        mealQuantity: {
            type: 'mealQuantity',
            showPart: true,
            size_1_0: 16,
            default_size_1_0: 16,
            slider_0: 50,
            lineSpacing: 1,
            bold: 400
        },
        qrCode: {
            showPart: false
        },
        userInfo: {
            type: 'userInfo',
            showPart: true,
            size_1_0: 16,
            default_size_1_0: 16,
            slider_0: 50,
            lineSpacing: 1,
            sampleText: 'Tom(1234)',
            bold: 700,
            //规则
            rule: {
                label: 'Name + Last 4 digits',
                value: 1
            }
        },
        orderSort: {
            type: 'orderSort',
            showPart: true,
            size_1_0: 20,
            default_size_1_0: 20,
            slider_0: 50,
            lineSpacing: 1,
            bold: 700
        },
        createTime: {
            type: 'createTime',
            showPart: true,
            size_1_0: 14,
            default_size_1_0: 14,
            slider_0: 50,
            lineSpacing: 1,
            bold: 400
        },
        orderType: {
            type: 'orderType',
            showPart: true,
            size_1_0: 20,
            default_size_1_0: 20,
            slider_0: 50,
            lineSpacing: 1,
            defaultSampleText: 'Delivery',
            bold: 700,
            //多语言
            languageIds: []
        },
        orderChannel: {
            type: 'orderChannel',
            showPart: false,
            size_1_0: 16,
            default_size_1_0: 16,
            slider_0: 50,
            lineSpacing: 1,
            sampleText: 'DoorDash',
            bold: 700
        },
        tableNo: {
            type: 'tableNo',
            showPart: false,
            size_1_0: 16,
            default_size_1_0: 16,
            slider_0: 50,
            lineSpacing: 1,
            sampleText: 'Table1',
            bold: 700
        },
        mealName: {
            type: 'mealName',
            showPart: true,
            size_1_0: 18,
            default_size_1_0: 18,
            slider_0: 50,
            lineSpacing: 1,
            defaultSampleText: 'Hot Chocolate Mocha(Large)',
            bold: 700,
            languageIds: []
        },
        modifier: {
            type: 'modifier',
            showPart: true,
            size_1_0: 14,
            default_size_1_0: 14,
            slider_0: 50,
            lineSpacing: 1,
            defaultSampleText: 'No ice, Low Sugar, No Bitter',
            bold: 400,
            languageIds: [],
            //每个项目一行
            isLineShow: false
        },
        orderNote: {
            type: 'orderNote',
            showPart: true,
            size_1_0: 14,
            default_size_1_0: 14,
            slider_0: 50,
            lineSpacing: 1,
            sampleText: '麻烦分开3个包装，谢谢！',
            bold: 400
        }
    };
}
//初始化基础配置数据
export function labelSettingInit() {
    return {
        type: 3,
        dingStyleIds: [1, 3, 2, 4, 12],
        extendJson: {
            cueTone: {
                label: 'No sound notification',
                value: 0
            },
            type: 3,
            copies: {
                label: '1 copy',
                value: 1
            },
            printSize: {
                label: "2 1/4'' X 2''",
                width: 57,
                height: 51,
                widthPX: 410,
                heightPX: 400
            },
            printSpeed: {
                id: 1,
                label: 'Max',
                data: 0,
                time: 0
            },
            upperOffset: 3,
            leftOffset: 2
        },
        //动态填充
        languageIds: null,
        //动态填充
        merchantId: null,
        name: '',
        printerType: null,
        ticketConfig: labelTicket()
    };
}
