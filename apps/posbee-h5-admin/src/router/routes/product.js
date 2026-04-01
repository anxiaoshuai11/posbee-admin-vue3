export default [
    {
        path: '/product',
        name: 'product',
        component: () => import('@/views/product/home/index.vue'),
        meta: {
            resource: 'product',
            contentClass: 'bg-f5f5f5'
        }
    },
    {
        path: '/product/recommend',
        name: 'product-recommend',
        component: () => import('@/views/product/recommend/index.vue'),
        meta: {
            resource: 'product-recommend',
            contentClass: 'bg-f5f5f5'
        }
    },
    {
        path: '/product/list',
        name: 'product-list',
        component: () => import('@/views/product/list/index.vue'),
        meta: {
            resource: 'product-list',
            contentClass: 'bg-f5f5f5'
        }
    },
    {
        path: '/product/identify',
        name: 'product-identify',
        component: () => import('@/views/product/identify/index.vue'),
        meta: {
            resource: 'product-identify',
            contentClass: 'bg-FAFAFA'
        }
    },
    {
        path: '/product/sales',
        name: 'product-sales',
        component: () => import('@/views/product/sales/index.vue'),
        meta: {
            resource: 'product-sales',
            contentClass: 'bg-f5f5f5'
        }
    },
    {
        path: '/product/charging',
        name: 'product-charging',
        component: () => import('@/views/product/charging/index.vue'),
        meta: {
            resource: 'product-charging',
            contentClass: 'bg-f5f5f5'
        }
    },
    {
        path: '/product/store',
        name: 'product-store',
        component: () => import('@/views/product/store/index.vue'),
        meta: {
            resource: 'product-store',
            contentClass: 'bg-f5f5f5'
        }
    },
    {
        path: '/product/online',
        name: 'product-online',
        component: () => import('@/views/product/online/index.vue'),
        meta: {
            resource: 'product-online',
            contentClass: 'bg-f5f5f5'
        }
    },
    {
        path: '/product/demand',
        name: 'special-demand',
        component: () => import('@/views/product/demand/index.vue'),
        meta: {
            resource: 'product-online',
            contentClass: 'bg-f5f5f5'
        }
    },
    {
        path: '/product/ayce',
        name: 'product-ayce',
        component: () => import('@/views/product/ayce/index.vue'),
        meta: {
            resource: 'product-ayce',
            contentClass: 'bg-f5f5f5'
        }
    }
];
