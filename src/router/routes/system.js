export default [
    {
        path: '/system',
        name: 'system',
        component: () => import('@/views/system/home/index.vue'),
        meta: {
            action: 'read',
            contentClass: 'bg-f5f5f5'
        }
    },
    {
        path: '/account',
        name: 'account',
        component: () => import('@/views/system/account/index.vue'),
        meta: {
            resource: 'ACCOUNT',
            action: 'read',
            contentClass: 'bg-f5f5f5'
        }
    },
    {
        path: '/personal-center',
        name: 'personal-center',
        component: () => import('@/views/system/account/personal/Personal.vue'),
        meta: {
            resource: 'ACCOUNT',
            action: 'read',
            contentClass: 'bg-f5f5f5'
        }
    },
    {
        path: '/device',
        name: 'device',
        component: () => import('@/views/system/device/index.vue'),
        meta: {
            resource: 'device',
            action: 'read',
            contentClass: 'bg-f5f5f5'
        }
    },
    {
        path: '/multilingual',
        name: 'multilingual',
        component: () => import('@/views/system/multilingual/index.vue'),
        meta: {
            resource: 'multilingual',
            action: 'read',
            contentClass: 'bg-f5f5f5'
        }
    },
    {
        path: '/business',
        name: 'business',
        component: () => import('@/views/system/business/index.vue'),
        meta: {
            resource: 'business'
        }
    }
    // {
    //     path: '/printer',
    //     name: 'printer',
    //     component: () => import('@/views/system/printer/index.vue'),
    //     meta: {
    //         resource: 'printer',
    //         action: 'read',
    //         contentClass: 'bg-f5f5f5',
    //     }
    // }
];
