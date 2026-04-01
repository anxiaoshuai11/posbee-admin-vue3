import { defineStore } from 'pinia'
import { get_product } from '@/api/modules/order.js'
import { setMerchantId } from '@/utils/request.js'
import { appLog } from '@/api/modules/common.js'

import { useMainStore } from '@/store/index.js'
import { useMerchaStore } from '@/store/mercha.js'
import { useLanguageStore } from '@/store/language.js'
import { useSettingStore } from '@/store/setting.js'

export const useGlobalStore = defineStore('global', {
    state: () => ({
        couponList: [],
        announcement: '',
        domainList: ['test.zbs.fronttab.com', 'dev.zbs.fronttab.com'],
        payInfo: {},
        num: 0,
        isInOrder: false,
        seatNum: '',
        seatId: '',
        firstToSeat: sessionStorage.getItem('firstToSeat') || true,
        quickTabsList: [],
        upsellTime: null,
        upsellSwitch: {}
    }),
    getters: {},
    actions: {
        setCouponList(list) {
            this.couponList = list
        },
        setAnnouncement(announcement) {
            this.announcement = announcement
        },
        setPayInfo(payInfo) {
            this.payInfo = payInfo
        },
        setNum(num) {
            this.num = num
        },
        setIsInOrder(order) {
            this.isInOrder = order
        },
        setSeatNum(seatNum) {
            this.seatNum = seatNum
        },
        setSeatId(id) {
            this.seatId = id
        },
        setFirstToSeat(bool) {
            this.firstToSeat = bool
        },
        setQuickTabsList(list) {
            this.quickTabsList = list
        },
        setUpsellSwitch(data) {
            this.upsellSwitch = data
        },
        setUpsellTime(data) {
            this.upsellTime = data
        },
        async getProductMsg(mid) {
            const mainStore = useMainStore()
            const merchaStore = useMerchaStore()
            const languageStore = useLanguageStore()
            const settingStore = useSettingStore()

            const stored = localStorage.getItem('pinia-main')
            const piniaMain = stored ? JSON.parse(stored) : {}
            

            const keyToCommit = [
                {
                    key: 'detail',
                    target: '',
                    self: true,
                    callback: (data) => {
                        if (data.isDel == 1) {
                            window.location.href = '/accountCancel'
                        }
                        setMerchantId(data.merchantId)
                        this.setAnnouncement(data.announcement)
                        const MEASUREMENT_ID = localStorage.getItem('MEASUREMENT_ID')
                        localStorage.setItem('accountId', data.accountId)
                        gtag('js', new Date())
                        gtag('config', MEASUREMENT_ID, {
                            debug_mode: true,
                            update: true,
                            mid: piniaMain?.mId,
                            accountId: localStorage.getItem('accountId'),
                            code: 'product',
                            codeType: 'ordering',
                            custom_map: {
                                dimension3: 'mid',
                                dimension4: 'code',
                                dimension5: 'codeType',
                                dimension6: 'accountId'
                            }
                        })
                        gtag('event', 'merchantFilter', { mid: piniaMain?.mId })
                        gtag('event', 'codeFilter', { code: 'product' })
                        gtag('event', 'codeTypeFilter', { codeType: 'ordering' })
                        gtag('event', 'accountIdFilter', { accountId: localStorage.getItem('accountId') })
                    }
                },
                {
                    key: 'delivery',
                    target: '',
                    self: true,
                    callback: (data) => {
                        merchaStore.setDeliverySetting(data)
                    }
                },
                {
                    key: 'paymentSetting',
                    target: '',
                    self: true,
                    callback: (data) => {
                        merchaStore.setPaymentSetting(data)
                    }
                },
                {
                    key: 'pointsSetting',
                    target: 'setIntegralSettings',
                    self: false
                },
                {
                    key: 'dingLanguage',
                    target: '',
                    self: true,
                    callback: (data) => {
                        languageStore.setdingLanguage(data)
                    }
                },
                {
                    key: 'couponList',
                    target: '',
                    self: true,
                    callback: (data) => {
                        this.setCouponList(data)
                    }
                },
                {
                    key: 'onlineOrderSetting',
                    target: '',
                    self: true,
                    callback: async (data, main) => {
                        if (data.langOptionList && !languageStore.lang) {
                            let [langOption] = data.langOptionList
                            localStorage.setItem('languageId', langOption.id)
                        }
                        let isError = false
                        if (data.businessTimeSettingVO.availableType == 1 && data.businessTimeSettingVO.dayAvailableTimeVO.length) {
                            if (data.businessTimeSettingVO.dayAvailableTimeVO[0].startTime >= data.businessTimeSettingVO.dayAvailableTimeVO[0].endTime) {
                                isError = true
                            }
                        } else {
                            for (const item in data.businessTimeSettingVO?.weekAvailableTimeVO) {
                                data.businessTimeSettingVO?.weekAvailableTimeVO[item].map((target) => {
                                    if (target.startTime >= target.endTime) {
                                        isError = true
                                    }
                                })
                            }
                        }
                        if (isError) {
                            const logData = {
                                level: 3,
                                message: `${main.detail.data.merchantId} ${main.detail.data.merchantName}Online Order 营业时间异常`,
                                title: '营业时间异常',
                                param: []
                            }
                            appLog(logData).then((res) => {
                                console.log('营业时间异常--已上报')
                            })
                        }
                        mainStore.setMerchantInfo(data)
                        await merchaStore.fetchOpeningHours()
                    }
                },
                {
                    key: 'orderSetting',
                    target: '',
                    self: true,
                    callback: (data) => {
                        settingStore.setOrderBasicSettings(data)
                    }
                },
                {
                    key: 'languageList',
                    target: '',
                    self: true,
                    callback: (data) => {
                        let merchantList = mainStore.merchantInfo.langOptionList
                        const languageId = localStorage.getItem('languageId')
                        let newList =
                            merchantList?.map((val) => {
                                let item = data.find((item) => item.id === val.id)
                                return {
                                    ...val,
                                    ...item,
                                    title: item.name
                                }
                            }) || []
                        let def = newList.find((item) => item.isDefault) || newList[0]

                        if (newList.length === 0) {
                            const en = data.find((item) => item.code === 'en') || {
                                code: 'en',
                                id: 0,
                                merchantId: mainStore.merchantInfo.merchantId,
                                name: 'English',
                                sort: 2
                            }
                            en.needUpdate = false
                            en.isFirst = true
                            languageStore.setLuanguage(en)
                        } else {
                            if (!newList.some((item) => item.id === languageId) || !languageStore.activeLang) {
                                def.isFirst = true
                                languageStore.setLuanguage(def)
                            } else {
                                languageStore.getLanguageDetailDingStyle({
                                    merchantId: mainStore.merchantInfo.merchantId,
                                    isFirst: true
                                })
                            }
                        }
                        languageStore.setLanguageList(newList)
                    }
                },
                {
                    key: 'function',
                    target: '',
                    self: true,
                    callback: (data) => {
                        settingStore.setFunctionSwitch(data)
                    }
                },
                {
                    key: 'quickTabs',
                    target: '',
                    self: true,
                    callback: (data) => {
                        this.setQuickTabsList(data)
                    }
                }
            ]
            try {
                if(!mid) {
                    return
                }
                const res = await get_product(mid)
                const data = res.data
                const keyList = ['couponList', 'detail', 'delivery', 'paymentSetting', 'pointsSetting', 'orderSetting', 'onlineOrderSetting', 'dingLanguage', 'languageList', 'function', 'quickTabs']
                for (const key of keyList) {
                    if (data?.hasOwnProperty(key)) {
                        if (data[key].code == 200) {
                            const targets = keyToCommit.find((item) => item.key == key)
                            if (targets) {
                                if (targets.self) {
                                    await targets.callback(data[key].data, data)
                                } else {
                                    if (targets.target === 'setIntegralSettings') {
                                        mainStore.setIntegralSettings(data[key].data)
                                    }
                                }
                            }
                        } else {
                            console.log(`[${key}] ${data[key].msg}`)
                        }
                    }
                }
            } catch (e) {
                console.log('error');
            }
        },
        async getQuickTabsList() {
            const mainStore = useMainStore()

            const res = await quickTabsList({
                merchantId: mainStore.merchantInfo.merchantId,
                type: 1
            })
            this.setQuickTabsList(res.data || [])
        }
    },
    persist: {
        key: 'fronteats-global',
        storage: localStorage
    }
})
