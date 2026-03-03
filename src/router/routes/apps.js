import i18n from '@/libs/i18n';
export default [
    // *===============================================---*
    // *--------- CHAT  ---------------------------------------*
    // *===============================================---*
    {
        path: '/apps/chat',
        name: 'apps-chat',
        component: () => import('@/views/apps/chat/Chat.vue'),
        meta: {
            contentRenderer: 'sidebar-left',
            contentClass: 'chat-application'
        }
    },
    // *===============================================---*
    // *--------- MERCHANT ---- ---------------------------------------*
    // *===============================================---*
    {
        path: '/apps/merchant/list',
        name: 'apps-merchant-list',
        component: () => import('@/views/apps/merchant/merchant-list/MerchantList.vue')
    },
    {
        path: '/apps/merchant/view',
        name: 'apps-merchant-view',
        component: () => import('@/views/apps/merchant/merchant-view/MerchantView.vue'),
        meta: {
            pageTitle: i18n.t('merchant'),
            breadcrumb: [
                {
                    text: i18n.t('merchant'),
                    to: '/apps/merchant/list'
                },
                {
                    text: i18n.t('details'),
                    active: true
                }
            ]
        }
    },
    {
        path: '/apps/merchant/edit/:id',
        name: 'apps-merchant-edit',
        component: () => import('@/views/apps/merchant/merchant-edit/MerchantEdit.vue'),
        meta: {
            pageTitle: i18n.t('merchant'),
            breadcrumb: [
                {
                    text: i18n.t('merchant'),
                    to: '/apps/merchant/list'
                },
                {
                    text: i18n.t('edit'),
                    active: true
                }
            ]
        }
    },
    {
        path: '/apps/merchant/add',
        name: 'apps-merchant-add',
        component: () => import('@/views/apps/merchant/merchant-add/MerchantAdd.vue'),
        meta: {
            pageTitle: i18n.t('merchant'),
            breadcrumb: [
                {
                    text: i18n.t('merchant'),
                    to: '/apps/merchant/list'
                },
                {
                    text: i18n.t('add_2'),
                    active: true
                }
            ]
        }
    },

    // *===============================================---*
    // *--------- Feedback ---- ---------------------------------------*
    // *===============================================---*
    {
        path: '/apps/feedback/list',
        name: 'apps-feedback-list',
        component: () => import('@/views/apps/feedback/feedback-list/FeedbackList.vue')
    },

    // *===============================================---*
    // *--------- CheckIn ---- ---------------------------------------*
    // *===============================================---*
    {
        path: '/apps/checkin/list',
        name: 'apps-checkin-list',
        component: () => import('@/views/apps/checkin/checkin-list/CheckinList.vue')
    }
];
