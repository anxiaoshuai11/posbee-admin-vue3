export default [
  {
    path: '/wait',
    name: 'wait',
    component: () => import('@/views/wait-pre/wait/index.vue'),
    meta: {
      resource: 'WAIT',
      action: 'read',
      contentClass: 'content-f5f5f',
    },
  },
  {
    path: '/pre',
    name: 'pre',
    component: () => import('@/views/wait-pre/pre/index.vue'),
    meta: {
      resource: 'PRE',
      action: 'read',
      contentClass: 'content-f5f5f',
    },
  },
]
