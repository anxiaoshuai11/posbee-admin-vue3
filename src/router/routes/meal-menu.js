export default [
  {
    path: '/meal-menu',
    name: 'mealMenu',
    component: () => import('@/views/meal-menu/index.vue'),
    meta: {
      resource: 'mealMenu',
      action: 'read',
      contentClass: 'bg-FAFAFA',
    },
  }
]
