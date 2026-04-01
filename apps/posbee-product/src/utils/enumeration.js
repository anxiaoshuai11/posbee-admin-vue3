let _i18n = null

export function setI18nInstance(i18nInstance) {
    _i18n = i18nInstance
}

function t(key) {
    if (_i18n && _i18n.global) {
        return _i18n.global.t(key)
    }
    return key
}

export function orderStatus() {
    return [
        { key: 1, value: t('waitingForAccept') },
        { key: 2, value: t('orderAccepted') },
        { key: 3, value: t('reserved') },
        { key: 4, value: t('preparing') },
        { key: 5, value: t('waitingForPickup') },
        { key: 6, value: t('pickedUp') },
        { key: 7, value: t('closed') },
        { key: 8, value: t('completed') },
        { key: 9, value: t('cancelled') },
        { key: 10, value: t('processing') }
    ]
}

export const payStatus = [
    { key: 1, value: 'notPaid' },
    { key: 2, value: 'paid' },
    { key: 3, value: 'refundProcessing' },
    { key: 4, value: 'partialRefund' },
    { key: 5, value: 'fullRefund' },
    { key: 6, value: 'refundFailed' },
    { key: 7, value: 'partialPaid' }
]

export function orderType() {
    return [
        { key: 2, value: t('takeout'), diningStyleVO: 'deliveryEnable' },
        { key: 3, value: t('storePickup'), diningStyleVO: 'pickupEnable' },
        { key: 4, value: t('curbsidePickup'), diningStyleVO: 'driveThruEnable' },
        { key: 5, value: t('dineIn'), diningStyleVO: 'dine in' }
    ]
}

export const payType = [
    { key: 1, value: 'payInStore' },
    { key: 2, value: 'creditCardPayment' },
    { key: 6, value: 'applePay' }
]

export const gender = [
    { key: 1, value: 'man' },
    { key: 2, value: 'woman' },
    { key: 3, value: 'Confidential' }
]

export function weekdays() {
    return {
        1: t('monday'),
        2: t('tuesday'),
        3: t('wednesday'),
        4: t('thursday'),
        5: t('friday'),
        6: t('saturday'),
        7: t('sunday')
    }
}

export function WeekdayAbbr() {
    return {
        1: t('mon'),
        2: t('tue'),
        3: t('wed'),
        4: t('thu'),
        5: t('fri'),
        6: t('sat'),
        7: t('sun')
    }
}

export const repertoryStatus = {
    1: '',
    2: '库存紧张',
    3: '售罄'
}
