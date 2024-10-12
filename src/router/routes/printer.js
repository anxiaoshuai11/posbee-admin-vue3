export default [
    {
        path: '/printer',
        name: 'printer',
        component: () => import('@/views/printer/index.vue'),
        meta: {
            resource: 'printer',
            action: 'read',
            contentClass: 'bg-f5f5f5'
        }
    }
];
