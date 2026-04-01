export function getStoreMenus() {
    const list = [
        {
            id: 1,
            label: 'tableManagement',
            remark: 'template.tableManagement',
            name: 'table-management',
            path: '/store/tableManagement'
        },
        {
            id: 2,
            label: 'secondaryScreen',
            remark: 'secondaryScreenLabel',
            name: 'secondary-screen',
            path: '/store/secondaryScreen'
        },
        {
            id: 3,
            label: 'kioskConfig',
            remark: 'kioskConfigLabel',
            name: 'kiosk-config',
            path: '/store/kioskConfig'
        }
    ];
    return list;
}
