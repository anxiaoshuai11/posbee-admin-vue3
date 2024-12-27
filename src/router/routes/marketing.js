export default [
    {
        path: '/marketing',
        name: 'marketing',
        component: () => import('@/views/marketing/index.vue'),
        meta: {
            resource: 'marketing',
            action: 'read',
            contentClass: 'bg-f5f5f5'
        }
    },
    {
        path: '/marketing/coupon',
        name: 'coupon',
        component: () => import('@/views/coupon/index.vue'),
        meta: {
            resource: 'coupon'
        }
    },
    {
        path: '/marketing/groupSending',
        name: 'coupon',
        component: () => import('@/views/marketing/groupSending/index.vue'),
        meta: {
            resource: 'groupSending'
        }
    },
    {
        path: '/marketing/giftCard',
        name: 'giftCard',
        component: () => import('@/views/marketing/card/index.vue'),
        meta: {
            resource: 'giftCard'
        }
    }
];
