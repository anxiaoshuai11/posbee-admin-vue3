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
            label: 'ordering'
        },
        list: [
            {
                label: 'onlineOrderList',
                remark: 'template.orderRecord',
                name: 'order-list',
                urlBtn: 'onlineOrderURL'
            },
            {
                label: 'posOrderingOrders',
                remark: 'template.posOrderRecord',
                name: 'order-offline-list'
            },
            {
                label: 'refundList',
                remark: 'template.refundOrderRecord',
                name: 'order-refund-list'
            }
        ]
    },
    {
        menus: {
            id: 2,
            type: 'setting',
            label: 'orderSet'
        },
        list: [
            {
                label: 'baseSetting',
                remark: 'template.orderBaseSet',
                name: 'order-base-setting',
                indexID: 0,
                params: {
                    tabIndex: 0
                }
            },
            {
                label: 'posOrderSetting',
                remark: 'posRemark',
                name: 'order-base-setting',
                indexID: 1,
                params: {
                    tabIndex: 1
                }
            },
            {
                label: 'onlineOrderSet',
                remark: 'template.onlineOrderSet',
                name: 'order-base-setting',
                indexID: 2,
                params: {
                    tabIndex: 2
                }
            },
            {
                label: 'thirdTakeAwaySetting',
                remark: 'template.thirdtakeawaySet',
                name: 'order-base-setting',
                indexID: 3,
                params: {
                    tabIndex: 3
                }
            },
            {
                label: 'orderCompletionSmsSettings',
                remark: 'template.orderCompletionSmsSettings',
                name: 'order-base-setting',
                indexID: 4,
                params: {
                    tabIndex: 4
                }
            }
        ]
    }
];
