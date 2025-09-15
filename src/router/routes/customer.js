export default [
    {
        path: '/customer',
        redirect: '/apps/users/list',
        name: 'customer',
        component: () => import('@/views/customer/home/index.vue'),
        meta: {
            action: 'read',
            contentClass: 'bg-f5f5f5'
        }
    },
    {
        path: '/apps/users/list',
        name: 'apps-users-list',
        component: () => import('@/views/apps/user/users-list/UsersList.vue'),
        meta: {
            action: 'read',
            contentClass: 'bg-f5f5f5'
            // keepAlive: true
        }
    },
    {
        path: '/apps/users/view',
        name: 'apps-users-view',
        component: () => import('@/views/apps/user/users-view/UsersView.vue'),
        meta: {
            action: 'read'
            // pageTitle: 'customer',
        }
    },
    {
        path: '/tag',
        name: 'customer-tags',
        component: () => import('@/views/customer/tag/index.vue'),
        meta: {
            resource: 'TAG',
            action: 'read',
            contentClass: 'bg-f5f5f5'
        }
    },
    /**
     *@author: Kristine
     *@date: 2023-04-28
     *@description: 黑名单
     *@param:
     */
    {
        path: '/black/list',
        name: 'blacklist',
        component: () => import('@/views/customer/blackList/index.vue'),
        meta: {
            contentClass: 'bg-f5f5f5'
        }
    },
    /**
     *@author: Kristine
     *@date: 2023-04-28
     *@description: 积分系统
     *@param:
     */
    {
        path: '/integral/detail',
        name: 'integral-detail',
        component: () => import('@/views/customer/integral/index.vue'),
        meta: {
            contentClass: 'bg-f5f5f5'
        }
    },
    {
        path: '/integral/setting',
        name: 'integral-setting',
        component: () => import('@/views/customer/integral/pointsSetting/index.vue'),
        meta: {
            contentClass: 'bg-f5f5f5'
        }
    },
    {
        path: '/integral/changeMeal',
        name: 'integral-changeMeal',
        component: () => import('@/views/customer/integral/changeMeal/index.vue'),
        meta: {
            contentClass: 'bg-f5f5f5'
        }
    },
    {
        path: '/integral/changeMeal/add',
        name: 'integral-changeMeal-add',
        component: () => import('@/views/customer/integral/changeMeal/add.vue'),
        meta: {
            contentClass: 'bg-f5f5f5'
        }
    }
];
