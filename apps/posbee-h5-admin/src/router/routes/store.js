export default [
    {
        path: '/store',
        name: 'store',
        component: () => import('@/views/apps/store/index.vue'),
        meta: {
            resource: 'store',
            action: 'read',
            contentClass: 'bg-f5f5f5'
        }
    },
    {
        path: '/store/tableManagement',
        name: 'store-table-management',
        component: () => import('@/views/apps/tableManagement/index.vue'),
        meta: {
            resource: 'tableManagement'
        }
    },
    {
        path: '/store/secondaryScreen',
        name: 'secondary-screen',
        component: () => import('@/views/apps/store/secondaryScreen/index.vue'),
        meta: {
            resource: 'secondaryScreen'
        }
    },
    {
        path: '/store/kioskConfig',
        name: 'kiosk-config',
        component: () => import('@/views/apps/store/kioskConfig/index.vue'),
        meta: {
            resource: 'kioskConfig'
        }
    }
];
