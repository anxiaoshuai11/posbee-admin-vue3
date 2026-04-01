export const navOptions = [
    {
        id: 1,
        type: 'groupBase',
        label: 'baseInfo'
    },
    {
        id: 2,
        type: 'groupMeal',
        label: 'meal'
    },
    {
        id: 3,
        type: 'groupSubGroup',
        label: 'subGroup'
    },
    {
        id: 4,
        type: 'groupTax',
        label: 'tax'
    },
    {
        id: 5,
        type: 'groupChannel',
        label: 'orderWay'
    },
    {
        id: 6,
        type: 'groupAdvance',
        label: 'advanceSetting',
        children: [
            {
                type: 'groupSales',
                label: 'saleClass'
            },
            {
                type: 'groupPrint',
                label: 'printerSetting'
            }
        ]
    }
];
