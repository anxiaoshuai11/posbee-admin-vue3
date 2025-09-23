export default [
    {
        path: '/review',
        name: 'review',
        component: () => import('@/views/review/index.vue'),
        meta: {
            action: 'read'
        }
    }
];
