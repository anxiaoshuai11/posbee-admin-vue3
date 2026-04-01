export default [
    {
        path: '/milk-tea',
        name: 'milk-tea',
        component: () => import('@/views/milkTea/index.vue')
    },

    {
        path: '/milkTea/setting/HH007',
        name: 'milkTeaSetting',
        component: () => import('@/views/milkTea/HH007/Setting.vue')
    },
    {
        path: '/milkTea/setting/ZEEWAY',
        name: 'milkTeaSetting',
        component: () => import('@/views/milkTea/ZEEWAY/Setting.vue')
    }
];
