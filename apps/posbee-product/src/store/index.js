import { defineStore } from 'pinia'

export { useMerchaStore } from './mercha.js'
export { useMerchaStore as useMearchaStore } from './mercha.js'
export { useLanguageStore } from './language.js'
export { useGlobalStore } from './global.js'
export { useAddressStore } from './address.js'
export { useSettingStore } from './setting.js'
export { useCouponStore } from './coupon.js'
export { useMealStore } from './meal.js'

import { useMerchaStore } from './mercha.js'
import { useAddressStore } from './address.js'
import { useLanguageStore } from './language.js'

import { get_user_detail } from '@/api/modules/login.js'
import { cart_add } from '@/api/modules/cart.js'
import { orderType } from '@/utils/enumeration.js'
import { identical, calculateTotalPrice } from '@/utils/index.js'
import defaultLogo from '@/assets/images/common/default-logo.svg'

const getDefaultState = () => {
    return {
        mId: '',
        isLogin: false,
        userInfo: {},
        merchantInfo: {},
        onlineSetting: {},
        cart: [],
        payOrderInfo: {},
        isLoginTimeout: false,
        isPointsSwitch: true,
        bogoStats: {},
        deliverySetting: null,
        paymentSetting: null,
        integralSettings: {},
        orderBasicSettings: {},
        rewardSettings: {
            main: true,
            view1: true,
            view2: true,
            view3: true,
            view4: true
        }
    }
}

export const useMainStore = defineStore('main', {
    state: () => getDefaultState(),
    getters: {
        cartTotal(state) {
            let length = 0
            if (this.usableCart.length) {
                length = this.usableCart.reduce((pre, next) => pre + next.quantity, 0)
            }
            return length
        },
        usableCart(state) {
            let newcart = []
            if (state.cart.length) {
                newcart = state.cart.filter((v) => {
                    let channelIds = v.channelIds.includes(this.orderMode)
                    let mealStatus = [0, 1, 2].includes(v.mealStatus)
                    let modifierStatus = v.modifierDTOList.length == 0 ? true : v.modifierDTOList.every((item) => [0, 1, 2].includes(item.modifierStatus))
                    if (channelIds && mealStatus && modifierStatus) {
                        return v
                    }
                })
            }
            return newcart
        },
        freeCart() {
            return this.usableCart.filter((item) => item.spendRewardEnable)
        },
        totalCartMoney() {
            let num = 0
            if (this.usableCart.length) {
                this.usableCart.map((item) => {
                    if (item.paymentCurrency == 2) {
                        num += calculateTotalPrice(0, item.modifierDTOList, item.quantity)
                    } else if (item.getOneOrderItemDTO && item.getOneOrderItemDTO.bogoSettingId) {
                        num += calculateTotalPrice(item.price, item.modifierDTOList, item.quantity) - calculateTotalPrice(item.price, [], item.getOneOrderItemDTO.quantity)
                    } else {
                        num += calculateTotalPrice(item.price, item.modifierDTOList, item.quantity)
                    }
                })
            }
            return num
        },
        merchantDetail(state) {
            return {
                ...state.merchantInfo.merchantDetail,
                logo: state?.merchantInfo?.merchantDetail?.logo ? state?.merchantInfo?.merchantDetail?.logo : defaultLogo
            }
        },
        diningStyleVO(state) {
            let newArr = orderType()?.filter((v) => {
                if (state.merchantInfo?.diningStyleVO?.[v.diningStyleVO]) {
                    v.id = v.key
                    v.name = v.value
                    return v
                }
            })
            return newArr
        },
        openingHours() {
            return useMerchaStore().openingHours
        },
        getBusinessStatus() {
            return useMerchaStore().getBusinessStatus
        },
        isOpeningHours(state) {
            const { onlineOrderTimeEnable, pauseBusinessType } = state.merchantInfo
            return !!(onlineOrderTimeEnable && pauseBusinessType === 0)
        },
        appointmentTime() {
            const merchaStore = useMerchaStore()
            return merchaStore.appointmentTime
        },
        orderMode() {
            const merchaStore = useMerchaStore()
            return merchaStore.orderMode
        },
        deliveryAddress() {
            const addressStore = useAddressStore()
            return addressStore.deliveryAddress
        },
        deliverySettingGetter() {
            const merchaStore = useMerchaStore()
            return merchaStore.deliverySetting
        },
        lang() {
            const languageStore = useLanguageStore()
            return languageStore.lang
        },
        presenTime() {
            const merchaStore = useMerchaStore()
            return merchaStore.presenTime
        },
        languageDiningList() {
            const languageStore = useLanguageStore()
            return languageStore.languageDiningList
        },
        availablePoints(state) {
            let count = state.userInfo.totalPoints
            this.usableCart.map((item) => {
                if (item.paymentCurrency == 2) {
                    count -= item.point * item.quantity
                }
            })
            return count
        },
        usedPoints() {
            let count = 0
            this.usableCart.map((item) => {
                if (item.paymentCurrency == 2) {
                    count += item.point * item.quantity
                }
            })
            return count
        },
        hasBogo() {
            return this.usableCart.some((item) => item.getOneOrderItemDTO && item.getOneOrderItemDTO.bogoSettingId && item.getOneOrderItemDTO.quantity)
        }
    },
    actions: {
        setIsLoginTimeout(isLoginTimeout) {
            this.isLoginTimeout = isLoginTimeout
        },
        resetState() {
            localStorage.clear()
            Object.assign(this.$state, getDefaultState())
        },
        resetUser() {
            let notPointCart = this.cart.filter((item) => item.paymentCurrency != 2)
            this.setCartToStorage(notPointCart)

            localStorage.removeItem('token')
            this.setUserInfo({})
            this.setIsLogin(false)
            this.setIsLoginTimeout(false)

            const addressStore = useAddressStore()
            addressStore.setDeliveryAddress({})

            const MEASUREMENT_ID = localStorage.getItem('MEASUREMENT_ID')
            gtag('js', new Date())
            gtag('config', MEASUREMENT_ID, {
                debug_mode: true,
                update: true,
                mid: this.mId,
                accountId: localStorage.getItem('accountId'),
                code: 'product',
                codeType: 'ordering',
                vipType: null,
                custom_map: {
                    dimension3: 'mid',
                    dimension4: 'code',
                    dimension5: 'codeType',
                    dimension6: 'accountId',
                    dimension7: 'vipType'
                }
            })
            gtag('event', 'merchantFilter', { mid: this.mId })
            gtag('event', 'codeFilter', { code: 'product' })
            gtag('event', 'codeTypeFilter', { codeType: 'ordering' })
            gtag('event', 'accountIdFilter', { accountId: localStorage.getItem('accountId') })
            gtag('event', 'vipTypeFilter', { vipType: null })
        },
        setmId(mid) {
            if (this.mId !== mid) {
                this.resetState()
            }
            this.mId = mid
        },
        setUserInfo(userInfo) {
            this.userInfo = userInfo
        },
        setMerchantInfo(merchantInfo) {
            this.merchantInfo = merchantInfo
            if (merchantInfo?.merchantDetail?.merchantName) {
                document.title = merchantInfo.merchantDetail.merchantName
            }
        },
        setOnlineSetting(onlineSetting) {
            this.onlineSetting = onlineSetting
        },
        setCartToStorage(cart) {
            this.cart = cart
            if (this.isLogin) {
                return this.postCart(cart)
            }
        },
        setIsLogin(isLogin) {
            this.isLogin = isLogin
        },
        setBogoStats(bogoStats) {
            this.bogoStats = bogoStats
        },
        setPayOrderInfo(payOrderInfo) {
            this.payOrderInfo = payOrderInfo
        },
        setDeliverySetting(deliverySetting) {
            this.deliverySetting = deliverySetting
        },
        setPaymentSetting(paymentSetting) {
            this.paymentSetting = paymentSetting
        },
        setIntegralSettings(integralSettings) {
            this.integralSettings = integralSettings
        },
        setRewardSettings(rewardSettings) {
            this.rewardSettings = rewardSettings
        },
        setOrderBasicSettings(orderBasicSettings) {
            this.orderBasicSettings = orderBasicSettings
        },
        mergeDuplicates(cart) {
            if (cart?.length === 1) {
                return this.setCartToStorage(cart)
            }
            let mergedData = []
            cart.forEach((dish) => {
                let isDuplicate = mergedData.some((mergedDish) => {
                    return identical(dish, mergedDish)
                })
                if (!isDuplicate) {
                    mergedData.push(dish)
                } else {
                    let existingDish = mergedData.find((mergedDish) => {
                        return identical(dish, mergedDish)
                    })
                    existingDish.quantity += dish.quantity
                    const { price, modifierDTOList, quantity } = existingDish
                    const discount = calculateTotalPrice(price, [], existingDish.getOneOrderItemDTO?.quantity || 0)
                    existingDish.totalPrice = calculateTotalPrice(price, modifierDTOList, quantity) - discount
                }
            })

            if (mergedData.length) {
                return this.setCartToStorage(mergedData)
            }
        },
        bogoCart({ newCart, goods, isUpdate }) {
            let bogoNum = 0,
                enoughNum = 0
            if (isUpdate) {
                this.cart.map((item) => {
                    if (item.specificationId && item.specificationId == goods.specificationId && !identical(item, goods)) {
                        bogoNum += item.getOneOrderItemDTO?.quantity || 0
                    }
                })
                enoughNum = goods.getOneOrderItemDTO?.bogoMax - bogoNum > Math.floor(goods.quantity / 2) ? goods.getOneOrderItemDTO?.bogoMax - bogoNum - Math.floor(goods.quantity / 2) : 0
            } else {
                this.cart.map((item) => {
                    if (item.specificationId && item.specificationId == goods.specificationId) {
                        bogoNum += item.getOneOrderItemDTO?.quantity || 0
                    }
                })
                enoughNum = goods.getOneOrderItemDTO?.bogoMax - bogoNum
            }
            newCart.forEach((item) => {
                if (item.specificationId && item.specificationId == goods.specificationId) {
                    if (item.paymentCurrency == 2) {
                        item.totalPrice = calculateTotalPrice([], item.modifierDTOList, item.quantity)
                        return
                    }
                    if (identical(item, goods)) {
                        const discount = calculateTotalPrice(item.price, [], item.getOneOrderItemDTO?.quantity || 0)
                        item.totalPrice = calculateTotalPrice(item.price, item.modifierDTOList, item.quantity) - discount
                        item.overBogo = goods.getOneOrderItemDTO?.quantity ? false : true
                    } else {
                        if (enoughNum) {
                            if (item.getOneOrderItemDTO && item.getOneOrderItemDTO.quantity != Math.floor(item.quantity / 2) && item.quantity != 1) {
                                const num =
                                    Math.floor(item.quantity / 2) - item.getOneOrderItemDTO?.quantity > enoughNum ? enoughNum : Math.floor(item.quantity / 2) - item.getOneOrderItemDTO?.quantity
                                item.getOneOrderItemDTO.quantity += num
                                enoughNum -= num
                            }
                        }
                    }
                }
            })
        },
        addToCart(goods) {
            let isNew = true
            let newCart = this.cart.map((item) => {
                if (!goods.spendRewardEnable && identical(item, goods)) {
                    item.quantity += goods.quantity
                    if (goods.needDouble) {
                        item.quantity += goods.getOneOrderItemDTO?.quantity || 1
                        item.getOneOrderItemDTO.quantity += goods.getOneOrderItemDTO?.quantity || 0
                    }
                    let sum = calculateTotalPrice(item.price, item.modifierDTOList, item.quantity)
                    item.totalPrice = sum
                    isNew = false
                    return item
                }
                return item
            })
            if (goods.needDouble) {
                goods.quantity += goods.getOneOrderItemDTO?.quantity || 1
            }
            if (isNew || this.cart.length === 0) newCart.push(goods)
            if (goods.getOneOrderItemDTO && goods.getOneOrderItemDTO.bogoSettingId) {
                this.bogoCart({ newCart, goods })
            }
            this.setCartToStorage(newCart)
        },
        updateCart(goods) {
            const channelOrder = goods.channelOrderingId
            const findResult = this.cart[channelOrder - 1].find((x) => x.mealId === goods.mealId)
            findResult.quantity = goods.quantity
            this.setCartToStorage(this.cart)
        },
        clearCart() {
            this.setCartToStorage([])
        },
        removeCart(newVal) {
            let newCart = this.cart.filter((item) => {
                if (!identical(item, newVal)) {
                    return item
                }
            })
            this.setCartToStorage(newCart)
        },
        renewalCart(newVal) {
            this.bogoCart({ newCart: this.cart, goods: newVal })
            this.setCartToStorage(this.cart)
        },
        replaceCartItem({ index, newItem }) {
            console.log('newItem', newItem, index, this.cart)
            if (index < 0 || index >= this.cart.length) {
                throw new Error('Invalid index')
            }
            const newCart = [...this.cart]
            newCart[index] = newItem
            if (newItem.getOneOrderItemDTO && newItem.getOneOrderItemDTO.bogoSettingId) {
                this.bogoCart({ newCart, goods: newItem, isUpdate: true })
            }
            this.setCartToStorage(newCart)
        },
        setPointsSwitchStatus(isPointsSwitch, callback) {
            if (this.integralSettings?.pointsEnable) {
                this.isPointsSwitch = isPointsSwitch
            } else {
                this.isPointsSwitch = false
            }
            callback && callback()
            return this.refreshCart
        },
        removeFreeCart() {
            this.cart = this.cart.filter((item) => !item.spendRewardEnable)
            this.setCartToStorage(this.cart)
        },
        async getUserDetail() {
            try {
                const res = await get_user_detail(this.mId)
                if (res.code == 200) {
                    if (res.data.firstName) {
                        res.data.username = res.data.firstName + ' ' + res.data.lastName
                    }
                    this.setUserInfo(res.data)
                    this.setIsLogin(true)
                    localStorage.setItem('vipType', res?.data.type)
                    const MEASUREMENT_ID = localStorage.getItem('MEASUREMENT_ID')
                    gtag('js', new Date())
                    gtag('config', MEASUREMENT_ID, {
                        debug_mode: true,
                        update: true,
                        mid: this.mId,
                        accountId: localStorage.getItem('accountId'),
                        code: 'product',
                        codeType: 'ordering',
                        vipType: localStorage.getItem('vipType'),
                        custom_map: {
                            dimension3: 'mid',
                            dimension4: 'code',
                            dimension5: 'codeType',
                            dimension6: 'accountId',
                            dimension7: 'vipType'
                        }
                    })
                    gtag('event', 'merchantFilter', { mid: this.mId })
                    gtag('event', 'codeFilter', { code: 'product' })
                    gtag('event', 'codeTypeFilter', { codeType: 'ordering' })
                    gtag('event', 'accountIdFilter', { accountId: localStorage.getItem('accountId') })
                    gtag('event', 'vipTypeFilter', { vipType: localStorage.getItem('vipType') })
                    return res
                }
            } catch (e) {
                console.log('获取用户详情失败')
            }
        },
        async postCart(cart) {
            const res = await cart_add({
                merchantId: this.merchantInfo.merchantId,
                cartInfo: JSON.stringify(cart)
            })
            if (res.code == 200) {
                return res
            }
            if (res.code == 500) {
                throw res
            }
        },
        refreshCart() {
            let cart = this.cart
            if (!this.isPointsSwitch) {
                cart = this.cart.map((item) => {
                    item.price = item.originalPrice ? item.originalPrice : item.price
                    item.paymentCurrency = 1
                    return item
                })
            }
            return this.mergeDuplicates(cart)
        }
    },
    persist: {
        key: 'fronteats-main',
        storage: localStorage
    }
})
