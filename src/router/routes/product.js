export default [
    {
        path: '/product',
        name: 'product',
        component: () => import('@/views/product/home/index.vue'),
        meta: {
            resource: 'product',
            contentClass: 'bg-f5f5f5',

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
    }
]
