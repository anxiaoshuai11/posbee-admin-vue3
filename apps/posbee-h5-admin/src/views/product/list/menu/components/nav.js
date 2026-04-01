export const navOptions = [
    {
        id: 1,
        type: 'menuBaseInfo',
        label: 'baseInfo'
    },
    {
        id: 2,
        type: 'menuGroup',
        label: 'menugroup'
    },
    {
        id: 3,
        type: 'menuTax',
        label: 'tax'
    },
    {
        id: 4,
        type: 'menuChannel',
        label: 'orderWay'
    },
    {
        id: 5,
        type: 'menuAdvance',
        label: 'advanceSetting',
        children: [
            {
                type: 'menuSales',
                label: 'saleClass'
            },
            {
                type: 'menuSalesTime',
                label: 'sellTime'
            },
            {
                type: 'menuPrint',
                label: 'printerRelated'
            }
        ]
    }
];
