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
            label: 'accountCenter'
        },
        list: [
            {
                label: 'personalData',
                remark: 'template.userInfoEdit',
                name: 'account',
                params: {
                    tabIndex: 0
                }
            },
            {
                label: 'packageAndBill',
                remark: 'template.lookRecord',
                name: 'account',
                params: {
                    tabIndex: 1
                }
            },
            {
                label: 'messageNotice',
                remark: 'template.messageNotice',
                name: 'account',
                params: {
                    tabIndex: 2
                }
            }
        ]
    },
    {
        menus: {
            id: 2,
            type: 'businessSetting',
            label: 'serviceSetup'
        },
        list: [
            {
                label: 'serviceSetup',
                remark: 'template.serviceSetup',
                name: 'business'
            }
        ]
    },
    {
        menus: {
            id: 3,
            type: 'equipment',
            label: 'deviceSetting'
        },
        list: [
            {
                label: 'deviceSetting',
                remark: 'template.deceivedManager',
                name: 'device'
            }
        ]
    },
    {
        menus: {
            id: 4,
            type: 'multilingual',
            label: 'multilang'
        },
        list: [
            {
                label: 'multiLangManager',
                remark: 'template.mutliManger',
                name: 'multilingual'
            },
            {
                label: 'importAndExport',
                remark: 'template.multiImportTip',
                popupRef: 'ImportPopup'
            }
        ]
    }
    // {
    //     menus: {
    //         id: 3,
    //         type: 'print',
    //         label: 'print'
    //     },
    //     list: [
    //         {
    //             label: 'print',
    //             remark: 'template.supportPrint',
    //             name: 'printer'
    //         }
    //     ]
    // },
];
