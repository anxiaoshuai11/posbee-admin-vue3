export const navOptions = [
    {
        id: 1,
        type: 'menuBaseInfo',
        label: '基础信息'
    },
    {
        id: 2,
        type: 'menuGroup',
        label: '菜单分组'
    },
    {
        id: 3,
        type: 'menuTax',
        label: '税'
    },
    {
        id: 4,
        type: 'menuChannel',
        label: '点餐渠道'
    },
    {
        id: 5,
        type: 'menuAdvance',
        label: '高级配置',
        children: [
            {
                type: 'menuSales',
                label: '销售分类'
            },
            {
                type: 'menuSalesTime',
                label: '售卖时间'
            },
            {
                type: 'menuPrint',
                label: '打印相关'
            }
        ]
    }
]
