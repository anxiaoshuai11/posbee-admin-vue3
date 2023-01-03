export default [
  {
    path: '/wait',
    name: 'wait',
    component: () => import('@/views/wait-pre/wait/wait.vue'),
    meta: {
      resource: 'WAIT',
      action: 'read',
      contentClass: 'wait-content',
    },
  },
]
