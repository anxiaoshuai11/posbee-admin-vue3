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
            label: '客户管理'
        },
        list: [
            {
                label: '客户列表',
                remark: '可以查看、管理客户',
                name: "apps-users-list"
            },
            {
                label: '黑名单',
                remark: '管理黑名单用户',
                name:"blacklist"
            }
        ]
    },
    {
        menus: {
            id: 2,
            type: 'tag',
            label: '客户标签'
        },
        list: [
            {
                label: '',
                remark: '提供客户标签设置',
                name:"customer-tags"
            }
        ]
    },
    {
        menus: {
            id: 3,
            type: 'integral',
            label: '积分系统'
        },
        list: [
            {
                label: '积分明细',
                remark: '支持查看客户的积分明细',
                name:"integral-detail"
            },
            {
                label: '规则设置',
                remark: '提供积分的规则设置',
                name:"integral-setting"
            },
            {
                label: '积分增减',
                remark: '如果客户积分出现异常或者需要进行调整,提供给管理员手动增减客户积分功能',
                name:"integral-changes"
            },
        ]
    },
    {
        menus: {
            id: 4,
            type: 'SMS',
            label: '短信记录'
        },
        list: [
            {
                label: '',
                remark: '支持查看给客户发送的信息记录',
                name: 'apps-chat'
            }
        ]
    }
]
