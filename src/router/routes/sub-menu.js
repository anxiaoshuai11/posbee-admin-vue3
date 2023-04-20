
export default [
  {
    path: '/sub-menu',
    component: () => import('@/views/sub-menu/index.vue'),
    meta: {
      resource: 'sub-menu',
      contentClass: 'bg-FAFAFA pr-0 pl-0'
    }
  }
]
