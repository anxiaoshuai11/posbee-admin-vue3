export default [
  {
    path: '/meal',
    name: 'meal',
    component: () => import('@/views/meal/index.vue'),
    meta: {
      resource: 'meal',
      action: 'read',
      contentClass: 'bg-FAFAFA pr-0 pl-0'
    }
  }
]
