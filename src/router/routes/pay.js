export default [
    {
      path: '/pay',
      name: 'pay',
      component: () => import('@/views/pay/home/index.vue'),
      meta: {
        action: 'read',
        contentClass: 'bg-f5f5f5',
        breadcrumb: [
          {
            text: '支付',
            active: true
          }
        ]
      }
    },
    /**
    *@author: Kristine
    *@date: 2023-5-4 11:54:34
    *@description: 支付
    *@param:
    */
    {
      path: '/pay-way',
      name: 'pay-way',
      component: () => import('@/views/pay/payway/index.vue'),
      meta: {
        action: 'read',
        contentClass: 'bg-f5f5f5',
        breadcrumb: [
          {
            text: '支付',
            to: '/pay'
          },
          {
            text: '支付方式',
            active: true
          }
        ]
      },
    },
    {
      path: '/tax-others',
      name: 'tax-others',
      component: () => import('@/views/pay/tax-others/index.vue'),
      meta: {
        action: 'read',
        contentClass: 'bg-f5f5f5',
        breadcrumb: [
          {
            text: '支付',
            to: '/pay'
          },
          {
            text: '税&其他费用',
            active: true
          }
        ]
      }
    },
    {
      path: '/refund-set',
      name: 'refund-set',
      component: () => import('@/views/pay/refund-setting/index.vue'),
      meta: {
        action: 'read',
        contentClass: 'bg-f5f5f5',
        breadcrumb: [
          {
            text: '支付',
            to: '/pay'
          },
          {
            text: '退款设置',
            active: true
          }
        ]
      }
    },
  ]
