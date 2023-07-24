export default [
    {
        path: '/statement',
        name: 'statement',
        component: () => import('@/views/statement/home/index.vue'),
        meta: {
            resource: 'HOME',
            action: 'read',
            contentClass: 'bg-f5f5f5',
        },
    },
    // {
    //     path: '/sales/report',
    //     name: 'sales-report',
    //     component: () => import('@/views/statement/sale/sale-report/SaleReport.vue'),
    //     meta: {
    //         resource: 'product-recommend',
    //         contentClass: 'bg-FAFAFA',
    //         breadcrumb: [
    //             {
    //                 text: 'reportForm',
    //                 to: '/statement'
    //             },
    //         ]
    //     }
    // },

]
