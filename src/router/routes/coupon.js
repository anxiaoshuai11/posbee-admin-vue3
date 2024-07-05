export default [
    {
        path: '/coupon',
        name: 'coupon',
        component: () => import('@/views/coupon/index.vue'),
        meta: {
            resource: 'coupon',
            action: 'read',
            contentClass: 'bg-f5f5f5'
        }
    }
];
