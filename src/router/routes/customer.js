export default [
  // *===============================================---*
  // *--------- USER ---- ---------------------------------------*
  // *===============================================---*
  {
    path: '/apps/users/list',
    name: 'apps-users-list',
    component: () => import('@/views/apps/user/users-list/UsersList.vue'),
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
      contentClass: 'content-f5f5f',
    },
  },
]
