/**
 *@author: Kristine
 *@date: 2023-5-4
 *@description: 支付
 *@param:
 */
export const payOption = [
  {
    menus: {
      id: 1,
      type: 'pay',
      label: '支付'
    },
    list: [
      {
        label: '支付方式',
        remark: '支持配置客户点餐订单支付时可以使用的支付方式',
        name: 'pay-set',
        params: {
          tabIndex: 0
        }
      },
      {
        label: '税&其他费用',
        remark: '支持配置客户点餐订单支付时可以使用的支付方式',
        name: 'pay-set',
        params: {
          tabIndex: 1
        }
      },
      {
        label: '退款设置',
        remark: '提供退款开关的展示，退款原因的设置',
        name: 'pay-set',
        params: {
          tabIndex: 2
        }
      }
    ]
  },

]
