export default [
  {
    path: '/wait-pre',
    name: 'wait-pre',
    component: () => import('@/views/wait-pre/home/index.vue'),
    meta: {
      // resource: 'wait-pre',
      action: 'read',
      contentClass: 'bg-f5f5f5',
      // breadcrumb: [
      //   {
      //     text: 'waitAndReservation',
      //     active: true
      //   }
      // ]
    }
  },
  /**
  *@author: Jarvan
  *@date: 2023-04-24 11:54:34
  *@description: 等位
  *@param:
  */

  {
    path: '/wait-list',
    name: 'wait-list',
    component: () => import('@/views/wait-pre/wait/index.vue'),
    meta: {
      // resource: 'wait-list',
      action: 'read',
      contentClass: 'bg-f5f5f5',
      breadcrumb: [
        {
          text: 'waitAndReservation',
          to: '/wait-pre'
        },
      ]
    },
  },
  // {
  //   path: '/wait-list',
  //   name: 'wait-list',
  //   component: () => import('@/views/wait-pre/wait/list/index.vue'),
  //   meta: {
  //     // resource: 'wait-list',
  //     action: 'read',
  //     contentClass: 'bg-f5f5f5',
  //     breadcrumb: [
  //       {
  //         text: '等位&预约',
  //         to: '/wait-pre'
  //       },
  //       {
  //         text: '等位订单',
  //         active: true
  //       }
  //     ]
  //   },
  // },
  // {
  //   path: '/wait-base-setting',
  //   name: 'wait-base-setting',
  //   component: () => import('@/views/wait-pre/wait/base-setting/index.vue'),
  //   meta: {
  //     // resource: 'wait-base-setting',
  //     action: 'read',
  //     contentClass: 'bg-f5f5f5',
  //     breadcrumb: [
  //       {
  //         text: '等位&预约',
  //         to: '/wait-pre'
  //       },
  //       {
  //         text: '基础设置',
  //         active: true
  //       }
  //     ]
  //   },
  // },
  // {
  //   path: '/wait-sms',
  //   name: 'wait-sms',
  //   component: () => import('@/views/wait-pre/wait/SMS/index.vue'),
  //   meta: {
  //     // resource: 'wait-sms',
  //     action: 'read',
  //     contentClass: 'bg-f5f5f5',
  //     breadcrumb: [
  //       {
  //         text: '等位&预约',
  //         to: '/wait-pre'
  //       },
  //       {
  //         text: 'SMS信息设置',
  //         active: true
  //       }
  //     ]
  //   },
  // },
  // {
  //   path: '/wait-send-msg',
  //   name: 'wait-send-msg',
  //   component: () => import('@/views/wait-pre/wait/send-msg/index.vue'),
  //   meta: {
  //     // resource: 'wait-sms',
  //     action: 'read',
  //     contentClass: 'bg-f5f5f5',
  //     breadcrumb: [
  //       {
  //         text: '等位&预约',
  //         to: '/wait-pre'
  //       },
  //       {
  //         text: '手动发送消息设置',
  //         active: true
  //       }
  //     ]
  //   },
  // },
  // {
  //   path: '/wait-people',
  //   name: 'wait-people',
  //   component: () => import('@/views/wait-pre/wait/people/index.vue'),
  //   meta: {
  //     // resource: 'wait-people',
  //     action: 'read',
  //     contentClass: 'bg-f5f5f5',
  //     breadcrumb: [
  //       {
  //         text: '等位&预约',
  //         to: '/wait-pre'
  //       },
  //       {
  //         text: '人数规模设置',
  //         active: true
  //       }
  //     ]
  //   },
  // },
  /**
  *@author: Jarvan
  *@date: 2023-04-24 11:53:30
  *@description: 预约
  *@param:
  */
  {
    path: '/pre-list',
    name: 'pre-list',
    component: () => import('@/views/wait-pre/pre/index.vue'),
    meta: {
      // resource: 'pre-list',
      action: 'read',
      contentClass: 'bg-f5f5f5',
      breadcrumb: [
        {
          text: 'waitAndReservation',
          to: '/wait-pre'
        },
        {
          text: 'reservationOrder',
          active: true
        }
      ]
    }
  },
  // {
  //   path: '/pre-base-setting',
  //   name: 'pre-base-setting',
  //   component: () => import('@/views/wait-pre/pre/base-setting/index.vue'),
  //   meta: {
  //     // resource: 'pre-list',
  //     action: 'read',
  //     contentClass: 'bg-f5f5f5',
  //     breadcrumb: [
  //       {
  //         text: '等位&预约',
  //         to: '/wait-pre'
  //       },
  //       {
  //         text: '基础设置',
  //         active: true
  //       }
  //     ]
  //   }
  // },
  // {
  //   path: '/pre-sms',
  //   name: 'pre-sms',
  //   component: () => import('@/views/wait-pre/pre/SMS/index.vue'),
  //   meta: {
  //     // resource: 'wait-sms',
  //     action: 'read',
  //     contentClass: 'bg-f5f5f5',
  //     breadcrumb: [
  //       {
  //         text: '等位&预约',
  //         to: '/wait-pre'
  //       },
  //       {
  //         text: 'SMS信息设置',
  //         active: true
  //       }
  //     ]
  //   }
  // },
]
