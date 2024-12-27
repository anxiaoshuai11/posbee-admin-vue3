export function getMarketing() {
    const list = [
        {
            id: 1,
            label: 'couponText',
            remark: 'setShopMaxout',
            name: 'couponText',
            path: '/marketing/coupon'
        },
        {
            id: 2,
            label: 'groupSending',
            remark: 'SendSMSNotifications',
            name: 'groupSending',
            path: '/marketing/groupSending'
        },
        {
            id: 3,
            label: 'giftCard',
            remark: 'giftCardLabel',
            name: 'giftCard',
            path: '/marketing/giftCard'
        }
    ];
    return list;
}
