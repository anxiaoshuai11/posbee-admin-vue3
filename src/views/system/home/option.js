/**
 *@author: Kristine
 *@date: 2023-5-8 09:44
 *@description: 系统
 *@param:
 */
export const systemOption = [
    {
        menus: {
            id: 1,
            type: 'account-center',
            label: '账号中心'
        },
        list: [
            {
                label: '个人资料',
                remark: '支持修改账号的昵称、邮箱、手机号、密码',
                name: 'account'
            },
            {
                label: '套餐&账单',
                remark: '提供查看套餐信息、账单记录',
                name: 'account'
            },
        ]
    },
    {
        menus: {
            id: 2,
            type: 'equipment',
            label: '设备管理'
        },
        list: [
            {
                label: '',
                remark: '支持设备管理',
                name: 'device'
            },
        ]
    },
    {
        menus: {
            id: 3,
            type: 'multilingual',
            label: '多语言'
        },
        list: [
            {
                label: '多语言管理',
                remark: '提供餐品、就餐方式、单品备注、退款原因、进行多语言管理',
                name: 'multilingual'
            },
            {
                label: '导入/导出',
                remark: '提供了多语言的导入、导出功能',
                popupRef: 'ImportPopup'
            },
        ]
    },
    {
        menus: {
            id: 3,
            type: 'print',
            label: '打印机'
        },
        list: [
            {
                remark: '支持打印机管理',
                name: 'print'
            }
        ]
    },
]
