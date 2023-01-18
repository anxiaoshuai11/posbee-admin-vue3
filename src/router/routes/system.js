export default [
  {
    path: '/account',
    name: 'account',
    component: () => import('@/views/system/account/index.vue'),
    meta: {
      resource: 'ACCOUNT',
      action: 'read',
      contentClass: 'content-f5f5f',
    },
  },
]
