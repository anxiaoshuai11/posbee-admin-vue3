export default [
    {
        path: '/system',
        name: 'system',
        component: () => import('@/views/system/home/index.vue'),
        meta: {
            action: 'read',
            contentClass: 'bg-f5f5f5',
            breadcrumb: [
                {
                    text: '系统',
                    active: true
                }
            ]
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
                    text: '系统',
                    to: '/system'
                },
                {
                    text: '账号中心',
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
                    text: '系统',
                    to: '/system'
                },
                {
                    text: '设备管理',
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
                    text: '系统',
                    to: '/system'
                },
                {
                    text: '多语言管理',
                    active: true
                }
            ]
        }
    },
    {
        path: '/print',
        name: 'print',
        component: () => import('@/views/system/print/index.vue'),
        meta: {
            resource: 'print',
            action: 'read',
            contentClass: 'bg-f5f5f5',
            breadcrumb: [
                {
                    text: '系统',
                    to: '/system'
                },
                {
                    text: '打印机',
                    active: true
                }
            ]
        }
    }
]
