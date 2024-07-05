/**
 *@author: Kristine
 *@date: 2023-06-29
 *@description: excel-to-json i18n
 *@param:
 */

export default [
    {
        path: '/excel2json',
        name: 'excel2json',
        component: () => import('@/views/excel2json/index'),
        meta: {
            action: 'read',
            contentClass: 'bg-f5f5f5',
            breadcrumb: [
                {
                    text: 'excel2json',
                    active: true
                }
            ]
        }
    }
];
