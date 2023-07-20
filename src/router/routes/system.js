export default [
    {
        path: '/system',
        name: 'system',
        component: () => import('@/views/system/home/index.vue'),
        meta: {
            action: 'read',
            contentClass: 'bg-f5f5f5',
            // breadcrumb: [
            //     {
            //         text: 'system',
            //         active: true
            //     }
            // ]
        }
    },
    {
        path: '/account',
        name: 'account',
        component: () => import('@/views/system/account/index.vue'),
        meta: {
            resource: 'ACCOUNT',
            action: 'read',
            contentClass: 'bg-f5f5f5',
            breadcrumb: [
                {
                    text: 'system',
                    to: '/system'
                },
                {
                    text: 'accountCenter',
                    active: true
                }
            ]
        },
    },
    {
        path: '/device',
        name: 'device',
        component: () => import('@/views/system/device/index.vue'),
        meta: {
            resource: 'device',
            action: 'read',
            contentClass: 'bg-f5f5f5',
            breadcrumb: [
                {
                    text: 'system',
                    to: '/system'
                },
                {
                    text: 'deviceSetting',
                    active: true
                }
            ]
        },
    },
    {
        path: '/multilingual',
        name: 'multilingual',
        component: () => import('@/views/system/multilingual/index.vue'),
        meta: {
            resource: 'multilingual',
            action: 'read',
            contentClass: 'bg-f5f5f5',
            breadcrumb: [
                {
                    text: 'system',
                    to: '/system'
                },
                {
                    text: 'multiLangManager',
                    active: true
                }
            ]
        }
    },
    {
        path: '/printer',
        name: 'printer',
        component: () => import('@/views/system/printer/index.vue'),
        meta: {
            resource: 'printer',
            action: 'read',
            contentClass: 'bg-f5f5f5',
            breadcrumb: [
                {
                    text: 'system',
                    to: '/system'
                },
                {
                    text: 'printer',
                    active: true
                }
            ]
        }
    }
]
