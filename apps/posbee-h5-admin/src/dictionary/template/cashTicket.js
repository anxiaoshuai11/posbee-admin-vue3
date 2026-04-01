//初始化基础配置数据

export function cashSettingInit() {
    return {
        type: 10,
        dingStyleIds: [1, 3, 2, 4, 12],
        extendJson: {
            cueTone: {
                label: 'No sound notification',
                value: 0
            },
            type: 6,
            printSize: {
                label: "3 1/8'' X 230'"
            },
            printSpeed: {
                id: 1,
                label: 'Max',
                data: 0,
                time: 0
            }
        },
        //动态填充
        languageIds: [1],
        //动态填充
        merchantId: null,
        name: '',
        printerType: null,
        ticketConfig: null
    };
}
