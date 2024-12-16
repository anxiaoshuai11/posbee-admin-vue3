export function getMarketing() {
    const list = [
        // {
        //     id: 1,
        //     label: 'brandCtrl',
        //     remark: 'brandCtrlLabel',
        //     name: 'brandCtrl',
        //     path: ''
        // },
        {
            id: 1,
            label: 'organizationManagement',
            remark: 'organizationManagementLabel',
            name: 'organizationManagement',
            path: '/organization/organizationManagement'
        },
        {
            id: 2,
            label: 'merchantCtrl',
            remark: 'merchantCtrlLabel',
            name: 'merchantCtrl',
            path: '/organization/merchant'
        },
        {
            id: 3,
            label: 'tableManagement',
            remark: 'template.tableManagement',
            name: 'table-management',
            path: '/organization/tableManagement'
        },

        {
            id: 4,
            label: 'userCtrl',
            remark: 'userCtrlLabel',
            name: 'userCtrl',
            path: '/organization/userCtrl'
        },
        {
            id: 5,
            label: 'roleCtrl',
            remark: 'roleCtrlLabel',
            name: 'roleCtrl',
            path: '/organization/roleCtrl'
        },
        {
            id: 5,
            label: 'userAttendanceTable',
            remark: 'userAttendanceTableLabel',
            name: 'userAttendanceTable',
            path: '/organization/userAttendanceTable'
        }
    ];
    return list;
}
