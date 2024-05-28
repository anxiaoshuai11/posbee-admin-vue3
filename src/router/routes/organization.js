export default [
    {
        path: '/organization',
        name: 'organization',
        component: () => import('@/views/apps/organization/index.vue'),
        meta: {
            resource: 'organization',
            action: 'read',
            contentClass: 'bg-f5f5f5',
        }
    },
    {
        path: '/organization/merchant',
        name: 'merchant',
        component: () => import('@/views/apps/merchant/merchant-list/MerchantList.vue'),
        meta: {
            resource: 'merchant',
        }
    },
    {
        path: '/organization/userCtrl',
        name: 'userCtrl',
        component: () => import('@/views/userCtrl/index.vue'),
        meta: {
            resource: 'userCtrl',
        }
    },
    {
        path: '/organization/userCtrl/add',
        name: 'userAdd',
        component: () => import('@/views/userCtrl/components/add.vue'),
        meta: {
            resource: 'userCtrl',
        }
    },
    {
        path: '/organization/userCtrl/edit',
        name: 'userEdit',
        component: () => import('@/views/userCtrl/components/edit.vue'),
        meta: {
            resource: 'userCtrl',
        }
    },
]