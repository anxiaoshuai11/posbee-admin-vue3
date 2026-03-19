export default [
    {
        path: '/marketing',
        name: 'marketing',
        component: () => import('@/views/marketing/index.vue'),
        meta: {
            resource: 'marketing',
            action: 'read',
            contentClass: 'bg-f5f5f5'
        }
    },
    {
        path: '/marketing/coupon',
        name: 'coupon',
        component: () => import('@/views/coupon/index.vue'),
        meta: {
            resource: 'coupon'
        }
    },
    {
        path: '/marketing/groupSending',
        name: 'coupon',
        component: () => import('@/views/marketing/groupSending/index.vue'),
        meta: {
            resource: 'groupSending'
        }
    },
    {
        path: '/marketing/giftCard',
        name: 'giftCard',
        component: () => import('@/views/marketing/card/index.vue'),
        meta: {
            resource: 'giftCard'
        }
    },
    {
        path: '/marketing/registerQr',
        name: 'registerQr',
        component: () => import('@/views/marketing/registerQr/index.vue')
    },
    {
        path: '/marketing/diyQrcode',
        name: 'diyQrcode',
        component: () => import('@/views/marketing/diyQrcode/index.vue')
    },
    {
        path: '/marketing/diyRegisterGuide',
        name: 'diyRegisterGuide',
        component: () => import('@/views/marketing/diyRegisterGuide/index.vue')
    },
    {
        path: '/marketing/registerGift',
        name: 'registerGuide',
        component: () => import('@/views/marketing/registerGift/index.vue')
    },
    {
        path: '/marketing/registerGuide',
        name: 'registerGuide',
        component: () => import('@/views/marketing/registerGuide/index.vue')
    },
    {
        path: '/marketing/happyHour',
        name: 'happyHour',
        component: () => import('@/views/marketing/happyHour/index.vue')
    },
    {
        path: '/marketing/happyHourCreate',
        name: 'happyHourCreate',
        component: () => import('@/views/marketing/happyHourCreate/index.vue')
    },
    {
        path: '/marketing/upsell',
        name: 'upSell',
        component: () => import('@/views/marketing/upSell/index.vue'),
        meta: {
            resource: 'coupon'
        }
    },
    {
        path: '/marketing/bogo',
        name: 'bogo',
        component: () => import('@/views/marketing/bogo/index.vue')
    },
    {
        path: '/marketing/bogoCreate',
        name: 'bogoCreate',
        component: () => import('@/views/marketing/bogoCreate/index.vue')
    },
    {
        path: '/marketing/mmsSending',
        name: 'mmsSending',
        component: () => import('@/views/marketing/mmsSending/index.vue')
    },
    {
        path: '/marketing/email',
        name: 'email',
        component: () => import('@/views/marketing/email/index.vue')
    },
    {
        path: '/marketing/email/settings',
        name: 'emailSetting',
        component: () => import('@/views/marketing/email/settings/index.vue')
    },
    {
        path: '/marketing/email/details',
        name: 'emailDetails',
        component: () => import('@/views/marketing/email/details/index.vue')
    },
    {
        path: '/marketing/enoughMoneySend',
        name: 'enoughMoneySend',
        component: () => import('@/views/marketing/enoughMoneySend/index.vue')
    },
    {
        path: '/marketing/enoughMoneySendCreate',
        name: 'enoughMoneySendCreate',
        component: () => import('@/views/marketing/enoughMoneySendCreate/index.vue')
    },
    {
        path: '/marketing/rewardsPageSettings',
        name: 'rewardsPageSettings',
        component: () => import('@/views/marketing/rewardsPageSettings/index.vue')
    }
];
