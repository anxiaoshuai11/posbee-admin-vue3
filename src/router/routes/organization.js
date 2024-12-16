export default [
    {
        path: '/organization',
        name: 'organization',
        component: () => import('@/views/apps/organization/index.vue'),
        meta: {
            resource: 'organization',
            action: 'read',
            contentClass: 'bg-f5f5f5'
        }
    },
    {
        path: '/organization/merchant',
        name: 'merchant',
        component: () => import('@/views/apps/merchant/merchant-list/MerchantList.vue'),
        meta: {
            resource: 'merchant'
        }
    },
    {
        path: '/organization/tableManagement',
        name: 'merchant',
        component: () => import('@/views/apps/tableManagement/index.vue'),
        meta: {
            resource: 'tableManagement'
        }
    },
    {
        path: '/organization/userCtrl',
        name: 'userCtrl',
        component: () => import('@/views/userCtrl/index.vue'),
        meta: {
            resource: 'userCtrl'
        }
    },
    {
        path: '/organization/userCtrl/add',
        name: 'userAdd',
        component: () => import('@/views/userCtrl/components/add.vue'),
        meta: {
            resource: 'userCtrl'
        }
    },
    {
        path: '/organization/userCtrl/edit',
        name: 'userEdit',
        component: () => import('@/views/userCtrl/components/edit.vue'),
        meta: {
            resource: 'userCtrl'
        }
    },
    {
        path: '/organization/roleCtrl',
        name: 'roleCtrl',
        component: () => import('@/views/roleCtrl/index.vue'),
        meta: {
            resource: 'roleCtrl'
        }
    },
    {
        path: '/organization/roleCtrl/edit',
        name: 'roleCtrl',
        component: () => import('@/views/roleCtrl/components/edit.vue'),
        meta: {
            resource: 'roleCtrl'
        }
    },
    {
        path: '/organization/userAttendanceTable',
        name: 'userAttendanceTable',
        component: () => import('@/views/userAttendanceTable/index.vue'),
        meta: {
            resource: 'userAttendanceTable'
        }
    },
    {
        path: '/organization/organizationManagement',
        name: 'organizationManagement',
        component: () => import('@/views/apps/organization/organizationManagement/index.vue'),
        meta: {
            resource: 'organizationManagement'
        }
    },
    {
        path: '/organization/organizationEdit',
        name: 'organizationEdit',
        component: () => import('@/views/apps/organization/organizationEdit/index.vue'),
        meta: {
            resource: 'organizationEdit'
        }
    }
];
