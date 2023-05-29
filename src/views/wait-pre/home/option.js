/**
 *@author: Jarvan
 *@date: 2023-04-24 10:55:41
 *@description: 等位预约
 *@param:
 */
export const waitPreOptions = [
  {
    menus: {
      id: 1,
      type: 'wait',
      label: '等位管理'
    },
    list: [
      {
        label: '等位订单',
        remark: '可以查看、管理所有等位订单记录',
        name: 'wait-list'
      },
      {
        label: '基础设置',
        remark: '提供等位开关、就餐人数限制、等位时间限制、客户等位时长区间限制等设置',
        name: 'wait-base-setting'
      },
      {
        label: 'SMS信息设置',
        remark: '提供等位短信信息相关的设置',
        name: 'wait-sms'
      },
      {
        label: '手动发送信息设置',
        remark: '提供门店pad端手动发送信息设置',
        name: 'wait-send-msg'
      },
      {
        label: '人数规模设置',
        remark: '提供等位人数规模设置',
        name: 'wait-people'
      },
    ]
  },
  {
    menus: {
      id: 2,
      type: 'pre',
      label: '预约管理'
    },
    list: [
      {
        label: '预约订单',
        remark: '可以查看、管理所有预约订单记录',
        name: 'pre-list'
      },
      {
        label: '基础设置',
        remark: '提供预约功能开关、就餐人数限制、预约时间限制等设置',
        name: 'pre-base-setting'
      },
      {
        label: 'SMS信息设置',
        remark: '提供预约短信信息相关的设置',
        name: 'pre-sms'
      }
    ]
  },
]
