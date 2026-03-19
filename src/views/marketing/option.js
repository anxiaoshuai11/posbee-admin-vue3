export function getMarketing() {
    const list = [
        {
            id: 1,
            label: 'loyalty',
            list: [
                {
                    //会员明细
                    id: 1,
                    label: 'memberList',
                    icon: require('@/assets/image/marketing/member-list.svg'),
                    launchDate: '',
                    path: '/apps/users/list'
                },
                {
                    //积分规则设置
                    id: 2,
                    label: 'pointsRuleSetting',
                    icon: require('@/assets/image/marketing/points-rule-setting.svg'),
                    launchDate: '',
                    path: '/integral/setting'
                },
                {
                    //积分明细 | 积分增减
                    id: 3,
                    label: 'pointsDetails',
                    icon: require('@/assets/image/marketing/points-details.svg'),
                    launchDate: '',
                    path: '/integral/detail'
                },
                {
                    //短信营销
                    id: 4,
                    label: 'sendMsgCtrl',
                    icon: require('@/assets/image/marketing/sms-management.svg'),
                    launchDate: '',
                    path: '/marketing/groupSending'
                },
                {
                    //注册二维码定制
                    id: 5,
                    label: 'registrationQRCode',
                    icon: require('@/assets/image/marketing/registration-qr-code.svg'),
                    tips: 'registrationQRCodeTip',
                    path: '/marketing/registerQr'
                },
                {
                    //注册引导页定制
                    id: 6,
                    label: 'landingPageDesign',
                    icon: require('@/assets/image/marketing/landing-page-design.svg'),
                    tips: 'landingPageDesignTip',
                    path: '/marketing/registerGuide'
                },
                {
                    //会员注册礼品
                    id: 7,
                    label: 'welcomeGift',
                    icon: require('@/assets/image/marketing/points-rule-setting.svg'),
                    tips: 'welcomeGiftTip',
                    path: '/marketing/registerGift'
                },
                {
                    //积分兑换餐品
                    id: 8,
                    label: 'pointsRedeem',
                    icon: require('@/assets/image/marketing/points-redeem.svg'),
                    tips: 'pointsRedeemTip',
                    path: '/integral/changeMeal'
                },
                {
                    //彩信营销
                    id: 9,
                    label: 'mmsCtrl',
                    icon: require('@/assets/image/marketing/mms-management.svg'),
                    launchDate: '',
                    tips: 'sendImageMessages',
                    path: '/marketing/mmsSending'
                },
                {
                    //邮件构建
                    id: 10,
                    label: 'emailMarketing',
                    icon: require('@/assets/image/marketing/email-marketing.svg'),
                    launchDate: '',
                    path: '/marketing/email'
                }
            ]
        },
        {
            id: 2,
            label: 'giftCard',
            list: [
                {
                    //实体礼品卡
                    id: 1,
                    label: 'giftCards',
                    icon: require('@/assets/image/marketing/gift-cards.svg'),
                    launchDate: '',
                    path: '/marketing/giftCard'
                },
                {
                    //电子礼品卡管理
                    id: 2,
                    label: 'eGiftCardsSetting',
                    icon: require('@/assets/image/marketing/e-gift-cards-setting.svg'),
                    launchDate: '',
                    path: ''
                }
            ]
        },
        {
            id: 3,
            label: 'growthTools',
            list: [
                {
                    //优惠券管理
                    id: 1,
                    label: 'couponManagement',
                    icon: require('@/assets/image/marketing/coupon-management.svg'),
                    launchDate: '',
                    path: '/marketing/coupon'
                },
                {
                    //整单|分类折扣
                    id: 2,
                    label: 'happyHour',
                    icon: require('@/assets/image/marketing/happy-hour.svg'),
                    launchDate: '',
                    path: '/marketing/happyHour'
                },
                {
                    //Upsell菜品推荐
                    id: 3,
                    label: 'upsellDishRecommend',
                    icon: require('@/assets/image/marketing/upsell-dish-recommend.svg'),
                    launchDate: '',
                    path: '/marketing/upSell'
                },
                {
                    //买A送B
                    id: 4,
                    label: 'buyOneGetOne',
                    icon: require('@/assets/image/marketing/buy-one-get-one.svg'),
                    launchDate: '',
                    path: '/marketing/bogo'
                },
                {
                    //满额赠菜
                    id: 5,
                    label: 'enoughMoneySend',
                    icon: require('@/assets/image/marketing/enoughMoney.svg'),
                    launchDate: '',
                    path: '/marketing/enoughMoneySend'
                },
                {
                    //在线点餐
                    id: 6,
                    label: 'rewardsPageSettings',
                    icon: require('@/assets/image/marketing/reward.svg'),
                    launchDate: '',
                    path: '/marketing/rewardsPageSettings',
                    tips: 'rewardsPageSettingsToast'
                }
            ]
        }
    ];
    return list;
}
