export default [
    {
        path: '/milk-tea',
        name: 'milk-tea',
        component: () => import('@/views/milkTea/index.vue')
    },

    {
        path: '/milkTea/setting',
        name: 'milkTeaSetting',
        component: () => import('@/views/milkTea/component/setting.vue')
    }
];
