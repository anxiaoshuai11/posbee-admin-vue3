export default [
    {
        path: '/pay',
        name: 'pay',
        component: () => import('@/views/pay/home/index.vue'),
        meta: {
            action: 'read',
            contentClass: 'bg-f5f5f5',
            // breadcrumb: [
            //     {
            //         text: 'pay',
            //         active: true
            //     }
            // ]
        }
    },
    /**
     *@author: Kristine
     *@date: 2023-5-4 11:54:34
     *@description: 支付
     *@param:
     */

    {
        path: '/pay-set',
        name: 'pay-set',
        component: () => import('@/views/pay/index.vue'),
        meta: {
            action: 'read',
            contentClass: 'bg-f5f5f5',
            // breadcrumb: [
            //     {
            //         text: 'pay',
            //         to: '/pay'
            //     }
            // ]
        },
    },

]
