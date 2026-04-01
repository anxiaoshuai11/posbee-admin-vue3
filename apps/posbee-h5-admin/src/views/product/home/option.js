/**
 *@author: Jarvan
 *@date: 2023-04-20 14:16:22
 *@description: 菜单管理home页配置
 *@param:
 */
export const productOptions = [
    {
        menus: {
            id: 1,
            type: 'meal',
            label: 'menuManage'
        },
        list: [
            {
                label: 'storeMenuManage',
                remark: 'template.storeMenuManage',
                name: 'product-store',
                menuType: 1
            },
            {
                label: 'onlineMenuManage',
                remark: 'template.onlineMenuManage',
                name: 'product-online',
                menuType: 3
            },
            // {
            //   label: 'menuRecommend',
            //   remark: 'template.oneStopMenuManage',
            //   name: 'product-recommend'
            // },
            {
                label: 'charge',
                remark: 'manageFlavorsAdditions',
                name: 'product-charging'
            }

            // {
            //   label: 'menuManageList',
            //   remark: 'template.menuListManage',
            //   name: 'product-list'
            // },
            // {
            //   label:'menuIdentify',
            //   remark: 'template.menuIdentify',
            //   name: 'product-identify',
            // },
        ]
    },
    {
        menus: {
            id: 2,
            type: 'action',
            label: 'batchActions'
        },
        list: [
            // {
            //   label: 'priceChange',
            //   remark: 'template.batchPriceManage',
            //   popupRef: 'EditPricePopup'
            // },
            // {
            //   label: 'importAndExport',
            //   remark: 'template.batchExportMeal',
            //   popupRef: 'ImportExportPopup'
            // },
            // {
            //   label: 'taxChannge',
            //   remark: 'template.batchChangeTax',
            //   name: 'product-list',
            //   //传参
            //   params: {
            //     tabIndex: 2
            //   }
            // },
            // {
            //   label: 'changeMealDes',
            //   remark: 'template.batchChangeDes',
            //   name: 'product-list',
            //   //传参
            //   params: {
            //     tabIndex: 2
            //   }
            // }
        ]
    },
    {
        menus: {
            id: 3,
            type: 'setting',
            label: 'set'
        },
        list: [
            {
                label: 'saleClass',
                remark: 'template.saleClassManage',
                name: 'product-sales'
            },
            {
                label: 'specialDemand',
                remark: 'demandRemark',
                name: 'special-demand'
            },
            {
                label: 'ayceManage',
                remark: 'template.ayceManage',
                name: 'product-ayce'
            }
        ]
    }
];
