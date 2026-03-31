export default [
    {
        path: '/online',
        name: 'online',
        component: () => import('@/views/apps/online/index.vue'),
        meta: {
            action: 'read',
            contentClass: 'bg-f5f5f5'
        }
    },
    {
        path: '/online/website',
        name: 'online-website',
        component: () => import('@/views/apps/online/website/index.vue'),
        meta: {
            action: 'read',
            contentClass: 'bg-f5f5f5'
        }
    },
    {
        path: '/online/website/decorate',
        name: 'online-website-decorate',
        component: () => import('@/views/apps/online/decorate/index.vue'),
        meta: {
            action: 'read',
            contentClass: 'bg-f5f5f5'
        }
    }
];
