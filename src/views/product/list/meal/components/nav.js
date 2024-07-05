export const navOptions = [
    {
        id: 1,
        type: 'mealBaseInfo',
        label: 'baseInfo'
    },
    {
        id: 2,
        type: 'mealPriceTax',
        label: 'priceAndTax'
    },
    {
        id: 3,
        type: 'mealCharging',
        label: 'charge'
    },
    {
        id: 4,
        type: 'mealChannel',
        label: 'orderWay'
    },
    {
        id: 5,
        type: 'mealAdvance',
        label: 'advanceSetting',
        children: [
            {
                type: 'mealInventory',
                label: 'inventory'
            },
            // {
            //   type: 'mealBarCode',
            //   label: '条形码'
            // },
            {
                type: 'mealShortcutKey',
                label: 'shortcutKey'
            },
            {
                type: 'mealDiscount',
                label: 'discount'
            },
            {
                type: 'mealSales',
                label: 'saleClass'
            },
            {
                type: 'mealPrintSetting',
                label: 'printerSetting'
            }
        ]
    }
];
