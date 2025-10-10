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
                    icon: require('@/assets/images/marketing/memberList.svg'),
                    launchDate: '',
                    path: '/apps/users/list'
                },
                {
                    //积分规则设置
                    id: 2,
                    label: 'pointsRuleSetting',
                    icon: require('@/assets/images/marketing/pointsRuleSetting.svg'),
                    launchDate: '',
                    path: '/integral/setting'
                },
                {
                    //积分明细 | 积分增减
                    id: 3,
                    label: 'pointsDetails',
                    icon: require('@/assets/images/marketing/pointsDetails.svg'),
                    launchDate: '',
                    path: '/integral/detail'
                },
                {
                    //短信营销
                    id: 4,
                    label: 'sendMsgCtrl',
                    icon: require('@/assets/images/marketing/SMSManagement.svg'),
                    launchDate: '',
                    path: '/marketing/groupSending'
                },
                {
                    //注册二维码定制
                    id: 5,
                    label: 'registrationQRCode',
                    icon: require('@/assets/images/marketing/registrationQRCode.svg'),
                    tips: 'registrationQRCodeTip',
                    path: '/marketing/registerQr'
                },
                {
                    //注册引导页定制
                    id: 6,
                    label: 'landingPageDesign',
                    icon: require('@/assets/images/marketing/landingPageDesign.svg'),
                    tips: 'landingPageDesignTip',
                    path: '/marketing/registerGuide'
                },
                {
                    //会员注册礼品
                    id: 7,
                    label: 'welcomeGift',
                    icon: require('@/assets/images/marketing/pointsRuleSetting.svg'),
                    tips: 'welcomeGiftTip',
                    path: '/marketing/registerGift'
                },
                {
                    //积分兑换餐品
                    id: 8,
                    label: 'pointsRedeem',
                    icon: require('@/assets/images/marketing/pointsRedeem.svg'),
                    tips: 'pointsRedeemTip',
                    path: '/integral/changeMeal'
                },
                {
                    //彩信营销
                    id: 9,
                    label: 'mmsCtrl',
                    icon: require('@/assets/images/marketing/mmsManagement.svg'),
                    launchDate: '',
                    path: '/marketing/mmsSending'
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
                    icon: require('@/assets/images/marketing/giftCards.svg'),
                    launchDate: '',
                    path: '/marketing/giftCard'
                },
                {
                    //电子礼品卡管理
                    id: 2,
                    label: 'eGiftCardsSetting',
                    icon: require('@/assets/images/marketing/eGiftCardsSetting.svg'),
                    launchDate: '10/31',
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
                    icon: require('@/assets/images/marketing/couponManagement.svg'),
                    launchDate: '',
                    path: '/marketing/coupon'
                },
                {
                    //整单|分类折扣
                    id: 2,
                    label: 'happyHour',
                    icon: require('@/assets/images/marketing/happyHour.svg'),
                    launchDate: '',
                    path: '/marketing/happyHour'
                },
                {
                    //Upsell菜品推荐
                    id: 3,
                    label: 'upsellDishRecommend',
                    icon: require('@/assets/images/marketing/upsellDishRecommend.svg'),
                    launchDate: '',
                    path: '/marketing/upSell'
                },
                {
                    //买A送B
                    id: 4,
                    label: 'buyOneGetOne',
                    icon: require('@/assets/images/marketing/buyOneGetOne.svg'),
                    launchDate: '',
                    path: '/marketing/bogo'
                }
            ]
        }
    ];
    return list;
}
