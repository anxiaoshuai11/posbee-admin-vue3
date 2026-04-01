export default [
    {
        path: '/printer',
        name: 'printer',
        component: () => import('@/views/printer/list.vue'),
        meta: {
            resource: 'printer',
            action: 'read',
            contentClass: 'bg-f5f5f5'
        }
    },
    {
        path: '/printer/index',
        name: 'printerIndex',
        component: () => import('@/views/printer/index.vue'),
        meta: {
            resource: 'printerIndex',
            action: 'read',
            contentClass: 'bg-f5f5f5'
        }
    },
    {
        path: '/printer/range',
        name: 'printerRange',
        component: () => import('@/views/printer/Range/index.vue'),
        meta: {
            resource: 'printerRange',
            action: 'read',
            contentClass: 'bg-f5f5f5'
        }
    }
];
