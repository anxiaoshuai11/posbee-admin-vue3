export default [
    {
        path: '/wait-pre',
        name: 'wait-pre',
        component: () => import('@/views/wait-pre/home/index.vue'),
        meta: {
            // resource: 'wait-pre',
            action: 'read',
            contentClass: 'bg-f5f5f5',
            // breadcrumb: [
            //   {
            //     text: 'waitAndReservation',
            //     active: true
            //   }
            // ]
        }
    },
    /**
     *@author: Jarvan
     *@date: 2023-04-24 11:54:34
     *@description: 等位
     *@param:
     */

    {
        path: '/wait-list',
        name: 'wait-list',
        component: () => import('@/views/wait-pre/wait/index.vue'),
        meta: {
            // resource: 'wait-list',
            action: 'read',
            contentClass: 'bg-f5f5f5',
        },
    },
    /**
     *@author: Jarvan
     *@date: 2023-04-24 11:53:30
     *@description: 预约
     *@param:
     */
    {
        path: '/pre-list',
        name: 'pre-list',
        component: () => import('@/views/wait-pre/pre/index.vue'),
        meta: {
            // resource: 'pre-list',
            action: 'read',
            contentClass: 'bg-f5f5f5',
        }
    },
]
