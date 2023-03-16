export default [
  {
    path: '/home',
    name: 'home',
    component: () => import('@/views/home/index.vue'),
    meta: {
      resource: 'HOME',
      action: 'read',
      contentClass: 'content-f5f5f',
    },
  },
]
