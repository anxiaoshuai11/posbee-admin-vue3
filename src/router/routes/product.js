export default [
    {
        path: '/product',
        name: 'product',
        component: () => import('@/views/product/home/index.vue'),
        meta: {
            resource: 'product',
            contentClass: 'bg-FAFAFA',

        }
    },
    {
        path: '/product/recommend',
        name: 'product-recommend',
        component: () => import('@/views/product/recommend/index.vue'),
        meta: {
            resource: 'product-recommend',
            contentClass: 'bg-FAFAFA'
        }
    },
    {
        path: '/product/list',
        name: 'product-list',
        component: () => import('@/views/product/list/index.vue'),
        meta: {
            resource: 'product-list',
            contentClass: 'bg-FAFAFA'
        }
    },
    {
        path: '/product/sales',
        name: 'product-sales',
        component: () => import('@/views/product/sales/index.vue'),
        meta: {
            resource: 'product-sales',
            contentClass: 'bg-FAFAFA'
        }
    }
]
