export default [
  {
    path: '/customer',
    name: 'customer',
    component: () => import('@/views/customer/home/index.vue'),
    meta: {
      action: 'read',
      contentClass: 'bg-f5f5f5',
      breadcrumb: [
        {
          text: '客户',
          active: true
        }
      ]
    }
  },
  {
    path: '/apps/users/list',
    name: 'apps-users-list',
    component: () => import('@/views/apps/user/users-list/UsersList.vue'),
    meta: {
      contentClass: 'bg-f5f5f5',
      breadcrumb: [
        {
          text: '客户管理',
          to: '/customer'
        },
        {
          text: '客户列表',
          active: true
        }
      ]
    }
  },
  {
    path: '/apps/users/view/:id',
    name: 'apps-users-view',
    component: () => import('@/views/apps/user/users-view/UsersView.vue'),
    meta: {
      pageTitle: 'customer',
      breadcrumb: [
        {
          text: 'customer',
          to: '/apps/users/list'
        },
        {
          text: 'details',
          active: true,
        },
      ],
    },
  },
  {
    path: '/apps/users/edit/:id',
    name: 'apps-users-edit',
    component: () => import('@/views/apps/user/users-edit/UsersEdit.vue'),
    meta: {
      pageTitle: 'customer',
      breadcrumb: [
        {
          text: 'customer',
          to: '/apps/users/list'
        },
        {
          text: 'edit',
          active: true,
        },
      ],
    },
  },
  {
    path: '/apps/users/add',
    name: 'apps-users-add',
    component: () => import('@/views/apps/user/users-add/UsersAdd.vue'),
    meta: {
      pageTitle: 'customer',
      breadcrumb: [
        {
          text: 'customer',
          to: '/apps/users/list'
        },
        {
          text: 'add',
          active: true,
        },
      ],
    },
  },
  {
    path: '/apps/users/group',
    name: 'apps-users-group',
    component: () => import('@/views/apps/user/group-message/index.vue'),
    meta: {
      pageTitle: 'customer',
      breadcrumb: [
        {
          text: 'customer',
          // to: '/apps/users/list'
        },
        {
          text: 'groupMessage',
          active: true,
        },
      ],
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
      breadcrumb: [
        {
          text: 'customer',
          to:"/customer"
        },
        {
          text: 'groupMessage',
          active: true,
        },
      ],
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
      breadcrumb: [
        {
          text: '客户管理',
          to: '/customer'
        },
        {
          text: '黑名单',
          active: true
        }
      ]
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
    component: () => import('@/views/customer/integral/points-detail/index.vue'),
    meta: {
      contentClass: 'bg-f5f5f5',
      breadcrumb: [
        {
          text: '客户管理',
          to: '/customer'
        },
        {
          text: '积分明细',
          active: true
        }
      ]
    }
  },
  {
    path: '/integral/setting',
    name: 'integral-setting',
    component: () => import('@/views/customer/integral/points-setting/index.vue'),
    meta: {
      contentClass: 'bg-f5f5f5',
      breadcrumb: [
        {
          text: '客户管理',
          to: '/customer'
        },
        {
          text: '积分设置',
          active: true
        }
      ]
    }
  },
  {
    path: '/integral/changes',
    name: 'integral-changes',
    component: () => import('@/views/customer/integral/increase-decrease/index.vue'),
    meta: {
      contentClass: 'bg-f5f5f5',
      breadcrumb: [
        {
          text: '客户管理',
          to: '/customer'
        },
        {
          text: '积分增减',
          active: true
        }
      ]
    }
  },
]
