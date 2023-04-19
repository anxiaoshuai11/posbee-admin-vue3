export default [
  {
    path: '/account',
    name: 'account',
    component: () => import('@/views/system/account/index.vue'),
    meta: {
      resource: 'ACCOUNT',
      action: 'read',
      contentClass: 'bg-f5f5f5',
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
    },
  },
]
