export const navOptions = [
    {
        id: 1,
        type: 'groupBase',
        label: '基础信息'
    },
    {
        id: 2,
        type: 'groupMeal',
        label: '餐品'
    },
    {
        id: 3,
        type: 'groupSubGroup',
        label: '子分组'
    },
    {
        id: 4,
        type: 'groupTax',
        label: '税'
    },
    {
        id: 5,
        type: 'groupChannel',
        label: '点餐渠道'
    },
    {
        id: 6,
        type: 'groupAdvance',
        label: '高级配置',
        children: [
            {
                type: 'groupSales',
                label: '销售分类'
            },
            {
                type: 'groupPrint',
                label: '打印设置'
            }
        ]
    }
]
