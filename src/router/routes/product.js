
export default [
  {
    path: '/product',
    name: 'product',
    component: () => import('@/views/sub-menu/index.vue'),
    meta: {
      resource: 'product',
      contentClass: 'bg-FAFAFA pr-0 pl-0'
    }
  },
  {
    path: '/product/recommend',
    name: 'product-recommend',
    component: () => import('@/views/product/recommend/index.vue'),
    meta: {
      resource: 'recommend',
      contentClass: 'bg-FAFAFA'
    }
  }
]
