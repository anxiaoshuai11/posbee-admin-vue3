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
      pageTitle: 'Customer',
      breadcrumb: [
        {
          text: 'Customer',
        },
        {
          text: 'View',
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
      pageTitle: 'Customer',
      breadcrumb: [
        {
          text: 'Customer',
        },
        {
          text: 'Edit',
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
      pageTitle: 'Customer',
      breadcrumb: [
        {
          text: 'Customer',
        },
        {
          text: 'Add',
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
      pageTitle: 'Customer',
      breadcrumb: [
        {
          text: 'Customer',
        },
        {
          text: 'Group Message',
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
