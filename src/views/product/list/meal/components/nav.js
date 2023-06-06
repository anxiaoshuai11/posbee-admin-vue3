export const navOptions = [
    {
        id: 1,
        type: 'mealBaseInfo',
        label: '基础信息'
    },
    {
        id: 2,
        type: 'mealPriceTax',
        label: '价格&税'
    },
    {
        id: 3,
        type: 'mealCharging',
        label: '口味加料库'
    },
    {
        id: 4,
        type: 'mealChannel',
        label: '点餐渠道'
    },
    {
        id: 5,
        type: 'mealAdvance',
        label: '高级配置',
        children: [
            {
                type: 'mealInventory',
                label: '库存'
            },
            // {
            //   type: 'mealBarCode',
            //   label: '条形码'
            // },
            {
                type: 'mealShortcutKey',
                label: '快捷键'
            },
            {
                type: 'mealDiscount',
                label: '打折'
            },
            {
                type: 'mealSales',
                label: '销售分类'
            },
            {
                type: 'mealPrintSetting',
                label: '打印设置'
            }
        ]
    }
]
