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
                name: 'wait-list',
                params: {
                    tabIndex: 0
                }
            },
            {
                label: 'baseSetting',
                remark: 'template.waitBaseSetManager',
                name: 'wait-list',
                params: {
                    tabIndex: 1
                }
            },
            {
                label: 'waitSmsSet',
                remark: 'template.waitSmsSetManager',
                name: 'wait-list',
                params: {
                    tabIndex: 2
                }
            }
            // {
            //   label: 'manualTransmission',
            //   remark: 'template.sendMsgManager',
            //   name: 'wait-list',
            //   params: {
            //     tabIndex: 3
            //   }
            // },
            // {
            //   label: 'populationSize',
            //   remark: 'template.waitPeopleManage',
            //   name: 'wait-list',
            //   params: {
            //     tabIndex: 4
            //   }
            // },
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
                name: 'pre-list',
                params: {
                    tabIndex: 0
                }
            },
            {
                label: 'baseSetting',
                remark: 'template.preBaseSetManage',
                name: 'pre-list',
                params: {
                    tabIndex: 1
                }
            },
            {
                label: 'preSmsSet',
                remark: 'template.preMsgManage',
                name: 'pre-list',
                params: {
                    tabIndex: 2
                }
            }
        ]
    }
];
