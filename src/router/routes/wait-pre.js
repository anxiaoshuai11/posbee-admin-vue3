export default [
  {
    path: '/wait',
    name: 'wait',
    component: () => import('@/views/wait-pre/wait/index.vue'),
    meta: {
      resource: 'WAIT',
      action: 'read',
      contentClass: 'bg-f5f5f5',
    },
  },
  {
    path: '/pre',
    name: 'pre',
    component: () => import('@/views/wait-pre/pre/index.vue'),
    meta: {
      resource: 'PRE',
      action: 'read',
      contentClass: 'bg-f5f5f5',
    },
  },
]
