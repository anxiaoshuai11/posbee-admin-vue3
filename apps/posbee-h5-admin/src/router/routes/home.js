export default [
    {
        path: '/home',
        name: 'home',
        component: () => import('@/views/home/index.vue'),
        meta: {
            resource: 'HOME',
            action: 'read',
            contentClass: 'bg-f5f5f5'
        }
    },
    {
        path: '/group',
        name: 'group-home',
        component: () => import('@/views/home/groupIndex.vue'),
        meta: {
            layout: 'full',
            resource: 'GROUP_HOME',
            action: 'read',
            contentClass: 'bg-f5f5f5'
        }
    }
];
