export default [
    {
        path: '/customer',
        name: 'customer',
        component: () => import('@/views/customer/home/index.vue'),
        meta: {
            action: 'read',
            contentClass: 'bg-f5f5f5',
        }
    },
    {
        path: '/apps/users/list',
        name: 'apps-users-list',
        component: () => import('@/views/apps/user/users-list/UsersList.vue'),
        meta: {
            contentClass: 'bg-f5f5f5'
        }
    },
    {
        path: '/apps/users/view/:id',
        name: 'apps-users-view',
        component: () => import('@/views/apps/user/users-view/UsersView.vue'),
        meta: {
            // pageTitle: 'customer',
        },
    },
    {
        path: '/apps/users/group',
        name: 'apps-users-group',
        component: () => import('@/views/apps/user/group-message/index.vue'),
        meta: {
            pageTitle: 'customer',
        },
    },
    {
        path: '/tag',
        name: 'customer-tags',
        component: () => import('@/views/customer/tag/index.vue'),
        meta: {
            resource: 'TAG',
            action: 'read',
            contentClass: 'bg-f5f5f5',
        },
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
            contentClass: 'bg-f5f5f5',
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
            contentClass: 'bg-f5f5f5',
        }
    }
]
