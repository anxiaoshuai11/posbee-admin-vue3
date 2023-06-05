/**
 *@author: Kristine
 *@date: 2023-04-25
 *@description: 订单
 *@param:
 */
export const orderOption = [
  {
    menus: {
      id: 1,
      type: 'order',
      label: '点餐订单'
    },
    list: [
      {
        label: '在线点餐订单',
        remark: '可以查看、管理所有在线点餐订单记录',
        name: 'order-list'
      },
      {
        label: '退款订单',
        remark: '可以查看点餐订单申请了退款的记录',
        name: 'order-refund-list'
      },
    ]
  },
  {
    menus: {
      id: 2,
      type: 'setting',
      label: '点餐设置'
    },
    list: [
      {
        label: '基础设置',
        remark: '提供预约取餐时间、商家接单方式、单号管理等基础设置',
        name: 'order-base-setting',
        indexID: 0,
        params:{
          tabIndex:0
        }
      },
      {
        label: '线上点餐设置',
        remark: '提供点餐开关、语言设置、营业时间、点餐短信等相关设置',
        name: 'order-base-setting',
        indexID: 1,
        params:{
          tabIndex:1
        }
      },
      {
        label: '自营外卖设置',
        remark: '提供自营外卖起送价、配送范围、配送费等设置',
        name: 'order-base-setting',
        indexID: 2,
        params:{
          tabIndex:2
        }
      }
    ]
  },
]
