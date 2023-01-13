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
]
