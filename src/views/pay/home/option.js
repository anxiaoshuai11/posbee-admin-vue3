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
            label: 'pay'
        },
        list: [
            {
                label: 'paymentMethods',
                remark: 'template.payWaySet',
                name: 'pay-set',
                params: {
                    tabIndex: 0
                }
            },
            {
                label: 'taxAndother',
                remark: 'template.taxAndTipAndPackage',
                name: 'pay-set',
                params: {
                    tabIndex: 1
                }
            },
            {
                label: 'serviceCharge',
                remark: 'template.serviceChargeTips',
                name: 'pay-set',
                params: {
                    tabIndex: 2
                }
            },
            {
                label: 'refundSet',
                remark: 'template.refundSetting',
                name: 'pay-set',
                params: {
                    tabIndex: 3
                }
            },
            {
                label: 'tipSetting',
                remark: 'template.tipSetting',
                name: 'pay-set',
                params: {
                    tabIndex: 4
                }
            }
        ]
    }
];
