/**
 *@author: Kristine
 *@date: 2023-04-28 10:55:41
 *@description: 客户
 *@param:
 */
export const customerOption = [
    {
        menus: {
            id: 1,
            type: 'manage',
            label: 'customerManagement'
        },
        list: [
            {
                label: 'customerList',
                remark: 'template.managerCust',
                name: 'apps-users-list'
            },
            {
                label: 'blackList',
                remark: 'template.blackManager',
                name: 'blacklist'
            }
        ]
    },
    {
        menus: {
            id: 2,
            type: 'tag',
            label: 'customerTags'
        },
        list: [
            {
                label: 'customerTags',
                remark: 'template.customerTagManager',
                name: 'customer-tags'
            }
        ]
    },
    {
        menus: {
            id: 3,
            type: 'integral',
            label: 'integrateSystem'
        },
        list: [
            {
                label: 'integrateDetail',
                remark: 'template.pointManager',
                name: 'integral-detail',
                params: {
                    tabIndex: 0
                }
            },
            {
                label: 'ruleSetting',
                remark: 'template.pointSetManager',
                name: 'integral-detail',
                params: {
                    tabIndex: 1
                }
            },
            {
                label: 'pointAddAndReduce',
                remark: 'template.pointA&R',
                name: 'integral-detail',
                params: {
                    tabIndex: 2
                }
            }
        ]
    }
    // {
    //     menus: {
    //         id: 4,
    //         type: 'SMS',
    //         label: 'smsRecord'
    //     },
    //     list: [
    //         {
    //             label: 'smsRecord',
    //             remark: 'template.SMSManager',
    //             name: 'apps-chat'
    //         }
    //     ]
    // }
];
