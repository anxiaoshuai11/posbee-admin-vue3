/**
 *@author: Kristine
 *@date: 2023-06-29
 *@description: excel-to-json i18n
 *@param:
 */

export default [
    {
        path: '/excelJson',
        name: 'excelJson',
        component: () => import('@/views/excelJson/index'),
        meta: {
            action: 'read',
            contentClass: 'bg-f5f5f5',
            breadcrumb: [
                {
                    text: 'excelJson',
                    active: true
                }
            ]
        }
    }
];
