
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
      resource: 'product-recommend',
      contentClass: 'bg-FAFAFA',
      breadcrumb: [
        {
          text: '菜单管理（推荐）',
        }
      ]
    }
  },
  {
    path: '/product/list',
    name: 'product-list',
    component: () => import('@/views/product/list/index.vue'),
    meta: {
      resource: 'product-list',
      contentClass: 'bg-FAFAFA',
      breadcrumb: [
        {
          text: '菜单管理（列表）',
        }
      ]
    }
  }
]
