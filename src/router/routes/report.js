export default [
    {
        path: '/report',
        name: 'report',
        component: () => import('@/views/report/home/index.vue'),
        meta: {
            resource: 'HOME',
            action: 'read',
            contentClass: 'bg-f5f5f5'
        }
    },
    {
        path: '/report/sales-report',
        name: 'sales-report',
        component: () => import('@/views/report/sale/sale-report/SaleReport.vue'),
        meta: {
            resource: 'product-recommend',
            contentClass: 'bg-FAFAFA'
        }
    },
    {
        path: '/report/sales-chart',
        name: 'sales-chart',
        component: () => import('@/views/report/sale/sale-chart/SaleChart.vue'),
        meta: {
            resource: 'product-recommend',
            contentClass: 'bg-FAFAFA'
        }
    },
    {
        path: '/report/menu-leader',
        name: 'menu-meal-sale-report',
        component: () => import('@/views/report/menu/menu-leader/MenuLeader.vue'),
        meta: {
            resource: 'product-recommend',
            contentClass: 'bg-FAFAFA'
        }
    },
    {
        path: '/report/meal-analysis',
        name: 'meal-analysis',
        component: () => import('@/views/report/menu/meal/MealAnalysis.vue'),
        meta: {
            resource: 'product-recommend',
            contentClass: 'bg-FAFAFA'
        }
    },
    {
        path: '/report/taste-analysis',
        name: 'taste-analysis',
        component: () => import('@/views/report/menu/taste/TasteAnalysis.vue'),
        meta: {
            resource: 'product-recommend',
            contentClass: 'bg-FAFAFA'
        }
    },
    {
        path: '/report/saleClass-analysis',
        name: 'saleClass-analysis',
        component: () => import('@/views/report/menu/sale-class/SaleClass.vue'),
        meta: {
            resource: 'product-recommend',
            contentClass: 'bg-FAFAFA'
        }
    },
    {
        path: '/report/pay-method',
        name: 'pay-method',
        component: () => import('@/views/report/payment/pay-method/PayMethod.vue'),
        meta: {
            resource: 'product-recommend',
            contentClass: 'bg-FAFAFA'
        }
    },
    {
        path: '/report/pay-card',
        name: 'pay-card',
        component: () => import('@/views/report/payment/card/CardReport.vue'),
        meta: {
            resource: 'product-recommend',
            contentClass: 'bg-FAFAFA'
        }
    },
    {
        path: '/report/user-analysis',
        name: 'user-analysis',
        component: () => import('@/views/report/user/userAnalysis.vue'),
        meta: {
            resource: 'product-recommend',
            contentClass: 'bg-FAFAFA'
        }
    },
    {
        path: '/report/abnormal-analysis',
        name: 'abnormal-analysis',
        component: () => import('@/views/report/abnormal/AbnormalAnalysis.vue'),
        meta: {
            resource: 'product-recommend',
            contentClass: 'bg-FAFAFA'
        }
    }
];
