import { timeCount } from '@/utils/time'

export const statementOption = [
    {
        menus: {
            id: 1,
            type: 'sale',
            label: 'sale',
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
            },
        ],
    },
    {
        menus: {
            id: 2,
            type: 'menu',
            label: 'menuAnalysis'
        },
        list: [
            {
                label: 'menuLeaderboard',
                remark: 'template.menuLeaderboard',
                name: 'account',
                icon: 'top'
            },
            {
                label: 'foodAnalysis',
                remark: 'template.foodAnalysis',
                name: 'account',
                icon: 'meal'
            },
            {
                label: 'tasteAnalysis',
                remark: 'template.tasteAnalysis',
                name: 'account',
                icon: 'bottle'
            },
            {
                label: 'salesClassificationAnalysis',
                remark: 'template.salesClassificationAnalysis',
                name: 'account',
                icon: 'category'
            },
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
                label: 'paymentMethod',
                remark: 'template.paymentMethod',
                name: 'account',
                icon: 'pay'
            },
            {
                label: 'cardReport',
                remark: 'template.cardReport',
                name: 'account',
                icon: 'report'
            },
        ]
    },
]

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
        label: 'paymentMethod',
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
        label: 'menu',
        tip: 'orderTimeStatistics'
    },
    {
        id: 11,
        type: 'item',
        label: 'menugroup',
        tip: 'orderTimeStatistics'
    },
    {
        id: 12,
        type: 'item',
        label: 'meal',
        tip: 'orderTimeStatistics'
    },
    {
        id: 13,
        type: 'item',
        label: 'saleClass',
        tip: 'orderTimeStatistics'
    }
]

export const shortcuts = [
    {
        text: 'today',
        onClick: function (picker) {
            picker.$emit('pick', timeCount(0, 1))
        }
    }, {
        text: 'yesterday',
        onClick: function (picker) {
            picker.$emit('pick', timeCount(1, 2))
        }
    }, {
        text: 'sevenDays',
        onClick: function (picker) {
            picker.$emit('pick', timeCount(0, 7))
        }
    }, {
        text: 'week',
        onClick: function (picker) {
            const day = new Date().getDay()// 返回0-6,0表示周日
            picker.$emit('pick', timeCount(day - 7, day))
        }
    }, {
        text: 'lastWeek',
        onClick: function (picker) {
            const day = new Date().getDay()// 返回0-6,0表示周日
            picker.$emit('pick', timeCount(day, day + 7))
        }
    }, {
        text: 'mouth',
        onClick: function (picker) {
            const nowMonth = new Date().getMonth() // 当前月
            const nowYear = new Date().getFullYear() // 当前年
            const start = new Date(nowYear, nowMonth, 1)
            const end = new Date(nowYear, nowMonth + 1, 0)
            end.setHours(23, 59, 59, 999)
            picker.$emit('pick', [start, end])
        }
    }, {
        text: 'lastMouth',
        onClick: function (picker) {
            let nowMonth = new Date().getMonth() // 当前月
            let nowYear = new Date().getFullYear() // 当前年
            if (nowMonth === 0) {
                nowMonth = 12
                nowYear = nowYear - 1
            }
            if (nowMonth < 10) {
                nowMonth = '0' + nowMonth
            }
            const start = new Date(nowYear, nowMonth - 1, 1)
            const end = new Date(nowYear, nowMonth, 0)
            end.setHours(23, 59, 59, 999)
            picker.$emit('pick', [start, end])
        }
    }, {
        text: 'threeMouths',
        onClick: function (picker) {
            const nowDay = new Date().getDate() // 当前日
            let nowMonth = new Date().getMonth() // 当前月
            let nowYear = new Date().getFullYear() // 当前年
            if (nowMonth === 0) {
                nowMonth = 12
                nowYear = nowYear - 1
            }
            if (nowMonth < 10) {
                nowMonth = '0' + nowMonth
            }
            const start = new Date(nowYear, nowMonth - 3, nowDay)
            const end = new Date(nowYear, nowMonth, nowDay)
            end.setHours(23, 59, 59, 999)
            picker.$emit('pick', [start, end])
        }
    }, {
        text: 'sixMouths',
        onClick: function (picker) {
            const nowDay = new Date().getDate() // 当前日
            let nowMonth = new Date().getMonth() // 当前月
            let nowYear = new Date().getFullYear() // 当前年
            if (nowMonth === 0) {
                nowMonth = 12
                nowYear = nowYear - 1
            }
            if (nowMonth < 10) {
                nowMonth = '0' + nowMonth
            }
            const start = new Date(nowYear, nowMonth - 6, nowDay)
            const end = new Date(nowYear, nowMonth, nowDay)
            end.setHours(23, 59, 59, 999)
            picker.$emit('pick', [start, end])
        }
    }
]
