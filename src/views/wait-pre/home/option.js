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
      label: 'waitManagement'
    },
    list: [
      {
        label: 'waitOrder',
        remark: 'template.waitOrderRecord',
        name: 'wait-list'
      },
      {
        label: 'baseSetting',
        remark: 'template.waitBaseSetManager',
        name: 'wait-base-setting'
      },
      {
        label: 'smsInfoSet',
        remark: 'template.waitSmsSetManager',
        name: 'wait-sms'
      },
      {
        label: 'manualTransmission',
        remark: 'template.sendMsgManager',
        name: 'wait-send-msg'
      },
      {
        label: 'populationSize',
        remark: 'template.waitPeopleManage',
        name: 'wait-people'
      },
    ]
  },
  {
    menus: {
      id: 2,
      type: 'pre',
      label: 'preManagement'
    },
    list: [
      {
        label: 'reservationOrder',
        remark: 'template.preOrderManage',
        name: 'pre-list'
      },
      {
        label: 'baseSetting',
        remark: 'template.preBaseSetManage',
        name: 'pre-base-setting'
      },
      {
        label: 'smsInfoSet',
        remark: 'template.preMsgManage',
        name: 'pre-sms'
      }
    ]
  },
]
