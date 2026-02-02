import { timeCount } from '@/utils/time';

export const reportOption = [
    {
        menus: {
            id: 1,
            type: 'sale',
            label: 'sale'
        },
        list: [
            {
                label: 'salesReport',
                remark: 'template.salesReport',
                name: 'sales-report',
                icon: 'line'
            },
            {
                label: 'salesChart',
                remark: 'template.salesChart',
                name: 'sales-chart',
                icon: 'pie'
            }
        ]
    },
    {
        menus: {
            id: 2,
            type: 'menu',
            label: 'menuAnalysis'
        },
        list: [
            {
                label: 'mealSaleReport.menuSaleTitle',
                remark: 'mealSaleReport.menuSaleTitleTips',
                name: 'menu-meal-sale-report',
                icon: 'top'
            },
            {
                label: 'mealSale',
                remark: 'template.foodAnalysis',
                name: 'meal-analysis',
                icon: 'meal'
            },
            {
                label: 'tasteAnalysis',
                remark: 'template.tasteAnalysis',
                name: 'taste-analysis',
                icon: 'bottle'
            },
            {
                label: 'salesClassificationAnalysis',
                remark: 'template.salesClassificationAnalysis',
                name: 'saleClass-analysis',
                icon: 'category'
            },
            {
                label: 'abnormalAnalysis',
                remark: 'template.abnormalAnalysis',
                name: 'abnormal-analysis',
                icon: 'report'
            }
        ]
    },
    {
        menus: {
            id: 3,
            type: 'pay',
            label: 'paymentAnalysis'
        },
        list: [
            {
                label: 'paymentMethods',
                remark: 'template.paymentMethod',
                name: 'pay-method',
                icon: 'pay'
            },
            {
                label: 'cardReport',
                remark: 'template.cardReport',
                name: 'pay-card',
                icon: 'report'
            }
        ]
    },
    {
        menus: {
            id: 4,
            type: 'user',
            label: 'userAnalysis'
        },
        list: [
            {
                label: 'userAnalysis',
                remark: 'template.userAnalysis',
                name: 'user-analysis',
                icon: 'user'
            }
        ]
    }
];

export const tapOptions = [
    {
        id: 1,
        type: 'all',
        label: 'all'
    },
    {
        id: 2,
        type: 'item',
        label: 'overview',
        tip: 'orderTimeStatistics'
    },
    {
        id: 3,
        type: 'item',
        label: 'eatWay',
        tip: 'orderTimeStatistics'
    },
    {
        id: 4,
        type: 'label',
        label: 'paymentRelated'
    },
    {
        id: 5,
        type: 'item',
        label: 'paymentMethods',
        tip: 'payTimeStatistics'
    },
    {
        id: 6,
        type: 'item',
        label: 'cardType',
        tip: 'payTimeStatistics'
    },
    {
        id: 7,
        type: 'item',
        label: 'integral',
        tip: 'orderTimeStatistics'
    },
    {
        id: 13,
        type: 'item',
        label: 'couponD',
        tip: 'orderTimeStatistics'
    },
    {
        id: 8,
        type: 'item',
        label: 'tax',
        tip: 'orderTimeStatistics'
    },
    {
        id: 9,
        type: 'label',
        label: 'menuAbout'
    },
    {
        id: 10,
        type: 'item',
        label: 'meal',
        tip: 'orderTimeStatistics'
    },
    {
        id: 11,
        type: 'item',
        label: 'charge',
        tip: 'orderTimeStatistics'
    },
    {
        id: 12,
        type: 'item',
        label: 'saleClass',
        tip: 'orderTimeStatistics'
    }
];

export const shortcuts = [
    {
        text: 'today',
        value: 'today',
        valueOf: function () {
            // picker.$emit('pick', timeCount(0, 1))
            return timeCount(0, 1);
        }
    },
    {
        text: 'yesterday',
        value: 'yesterday',
        valueOf: function () {
            // picker.$emit('pick', timeCount(1, 2))
            return timeCount(1, 2);
        }
    },
    {
        text: 'sevenDays',
        value: 'sevenDays',
        valueOf: function () {
            return timeCount(0, 7);
        }
    },
    {
        text: 'week',
        value: 'week',
        valueOf: function () {
            let day = Date.zoneDate().isoWeekday(); // 返回0-6,0表示周日
            return timeCount(day - 7, day);
        }
    },
    {
        text: 'lastWeek',
        value: 'lastWeek',
        valueOf: function () {
            let day = Date.zoneDate().isoWeekday(); // 返回0-6,0表示周日
            return timeCount(day, day + 7);
        }
    },
    {
        text: 'mouth',
        value: 'mouth',
        valueOf: function () {
            return timeCount(0, 1, 'month');
        }
    },
    {
        text: 'lastMouth',
        value: 'lastMouth',
        valueOf: function () {
            return timeCount(1, 2, 'month');
        }
    },
    {
        text: 'threeMouths',
        value: 'threeMouths',
        valueOf: function () {
            return timeCount(0, 3, 'month');
        }
    },
    {
        text: 'sixMouths',
        value: 'sixMouths',
        valueOf: function () {
            return timeCount(0, 6, 'month');
        }
    },
    {
        text: 'diy',
        value: 'diy',
        valueOf: function () {
            return [];
        }
    }
];
