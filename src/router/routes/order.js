export default [
    {
      path: '/order',
      name: 'order',
      component: () => import('@/views/order/home/index.vue'),
      meta: {
        action: 'read',
        contentClass: 'bg-f5f5f5',
        // breadcrumb: [
        //   {
        //     text: 'order',
        //     active: true
        //   }
        // ]
      }
    },
    /**
    *@author: Kristine
    *@date: 2023-04-24 11:54:34
    *@description: 点餐订单
    *@param:
    */
    {
      path: '/order-list',
      name: 'order-list',
      component: () => import('@/views/order/orders/list/index.vue'),
      meta: {
        action: 'read',
        contentClass: 'bg-f5f5f5',
        breadcrumb: [
          {
            text: 'order',
            to: '/order'
          },
          {
            text: 'onlineOrderList',
            active: true
          }
        ]
      },
    },
    {
      path: '/order-refund-list',
      name: 'order-refund-list',
      component: () => import('@/views/order/orders/refundList/index.vue'),
      meta: {
        action: 'read',
        contentClass: 'bg-f5f5f5',
        breadcrumb: [
          {
            text: 'order',
            to: '/order'
          },
          {
            text: 'refundList',
            active: true
          }
        ]
      },
    },
    /**
    *@author: Kristine
    *@date: 2023-04-25
    *@description: 点餐设置
    *@param:
    */
    {
      path: '/order-base-setting',
      name: 'order-base-setting',
      component: () => import('@/views/order/ordering-setting/index.vue'),
      meta: {
        action: 'read',
        contentClass: 'bg-f5f5f5',
        breadcrumb: [
          {
            text: 'order',
            to: '/order'
          },
          {
            text: 'orderSet',
            active: true
          }
        ]
      }
    }
  ]
