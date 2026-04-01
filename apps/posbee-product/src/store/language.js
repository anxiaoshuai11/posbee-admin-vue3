import { defineStore } from 'pinia'
import { languageOnlineList, languageMenuPreviewList, languageDetailDingStyle } from '@/api/modules/language.js'
import { gtagFun } from '@/utils/googleAnalytics.js'
import { i18n } from '@/locale/index.js'

import deliveryImg from '@/assets/images/home/delivery.png'
import delivery2Img from '@/assets/images/home/delivery2.png'
import deliveryCommonImg from '@/assets/images/common/delivery.png'
import activeDeliveryImg from '@/assets/images/common/active_delivery.png'
import packImg from '@/assets/images/home/pack.png'
import pack2Img from '@/assets/images/home/pack2.png'
import packCommonImg from '@/assets/images/common/pack.png'
import activePackImg from '@/assets/images/common/active_pack.png'
import carsideImg from '@/assets/images/home/carside.png'
import carside2Img from '@/assets/images/home/carside2.png'
import carsideCommonImg from '@/assets/images/common/carside.png'
import activeCarsideImg from '@/assets/images/common/active_carside.png'

import { useSettingStore } from '@/store/setting.js'
import { useMainStore } from '@/store/index.js'
import { useGlobalStore } from '@/store/global.js'

export const useLanguageStore = defineStore('language', {
    state: () => ({
        languageList: [],
        languageDiningList: [],
        lang: 'en',
        activeLang: 'en',
        dingLanguage: null
    }),
    getters: {
        uselanguageDiningList(state) {
            const settingStore = useSettingStore()
            const mainStore = useMainStore()

            if (settingStore.functionSwitch?.onlineOrdering === 0) {
                return []
            }
            return state.languageDiningList.filter((item) => {
                let [value] = (mainStore.diningStyleVO || []).filter((v) => v.id === item?.id)
                if (value) {
                    return item
                }
            })
        },
        currentLanguage(state) {
            const languageId = localStorage.getItem('languageId')
            let currentLanguage = state.languageList.find((item) => item.id === languageId)
            if (state.activeLang) {
                return state.activeLang
            } else {
                return currentLanguage?.name
            }
        }
    },
    actions: {
        setLanguageList(languageList) {
            this.languageList = languageList
        },
        setLang(lang) {
            this.lang = lang
        },
        setLanguageDiningList(languageDiningList) {
            this.languageDiningList = languageDiningList
        },
        setActiveLang(activeLang) {
            this.activeLang = activeLang
        },
        setdingLanguage(dingLanguage) {
            this.dingLanguage = dingLanguage
        },
        async getLanguageList(merchantId) {
            try {
                const mainStore = useMainStore()

                const res = await languageOnlineList(merchantId)
                const languageId = localStorage.getItem('languageId')
                let languageList = res.data
                let merchantList = mainStore.merchantInfo.langOptionList
                let newList =
                    merchantList?.map((val) => {
                        let item = languageList.find((item) => item.id === val.id)
                        return {
                            ...val,
                            ...item,
                            title: item.name
                        }
                    }) || []
                let def = newList.find((item) => item.isDefault) || newList[0]
                if (newList.length === 0) {
                    const en = languageList.find((item) => item.code === 'en')
                    this.setLuanguage(en)
                } else {
                    if (!newList.some((item) => item.id === languageId) || !this.activeLang) {
                        this.setLuanguage(def)
                    }
                }
                this.setLanguageList(newList)
                return newList
            } catch (error) {
                console.log('获取多语言列表失败')
            }
        },
        async getMenuPreviewLanguageList(merchantId) {
            try {
                const res = await languageMenuPreviewList(merchantId)
                let newList = res.data?.map((item) => {
                    item.title = item.name
                    return item
                })
                this.setLanguageList(newList)
                return newList
            } catch (e) {
                console.log('获取多语言列表失败')
            }
        },
        getLanguageDetailDingStyle(e) {
            const mainStore = useMainStore()
            const merchantId = e.merchantId

            let list = [
                {
                    remark: 'Good taste',
                    imgUrl: deliveryImg,
                    orderUrl: delivery2Img,
                    wayImgUrl: deliveryCommonImg,
                    activeWayImgUrl: activeDeliveryImg,
                    fieldName: 'deliveryEnable',
                    backGroundColor: '#F55A56',
                    enable: 0,
                    url: '/pos/order/index',
                    param: { channelOrderingId: 2 }
                },
                {
                    remark: 'Good taste',
                    imgUrl: packImg,
                    orderUrl: pack2Img,
                    wayImgUrl: packCommonImg,
                    activeWayImgUrl: activePackImg,
                    fieldName: 'pickupEnable',
                    backGroundColor: '#7469F4',
                    enable: 0,
                    url: '/pos/order/index',
                    param: { channelOrderingId: 3 }
                },
                {
                    remark: 'Good taste',
                    imgUrl: carsideImg,
                    orderUrl: carside2Img,
                    wayImgUrl: carsideCommonImg,
                    activeWayImgUrl: activeCarsideImg,
                    fieldName: 'driveThruEnable',
                    backGroundColor: '#78B937',
                    enable: 0,
                    url: '/pos/order/index',
                    param: { channelOrderingId: 4 }
                },
                {
                    remark: 'Good taste',
                    imgUrl: carsideImg,
                    orderUrl: carside2Img,
                    wayImgUrl: carsideCommonImg,
                    activeWayImgUrl: activeCarsideImg,
                    fieldName: 'Dine in',
                    backGroundColor: '#78B937',
                    enable: 0,
                    url: '/pos/order/index',
                    param: { channelOrderingId: 14 }
                }
            ]
            let datas = []
            if (e.isFirst) {
                datas = this.dingLanguage
                let newList = datas?.map((v, index) => {
                    let copyVal = { ...v }
                    copyVal.title = v.name
                    return { ...copyVal, ...list[index] }
                })
                if (newList?.length) {
                    const newArray = newList?.filter((item) => item.id !== 2)
                    const elementToMove = newList?.find((item) => item.id === 2)
                    newArray.push(elementToMove)
                    this.setLanguageDiningList(newArray)
                }
            } else {
                return new Promise((resolve, reject) => {
                    languageDetailDingStyle(merchantId)
                        .then((res) => {
                            if (res.code === '200') {
                                let newList = res.data.map((v, index) => {
                                    let copyVal = { ...v }
                                    copyVal.title = v.name
                                    return { ...copyVal, ...list[index] }
                                })
                                const newArray = newList.filter((item) => item.id !== 2)
                                const elementToMove = newList.find((item) => item.id === 2)
                                newArray.push(elementToMove)
                                this.setLanguageDiningList(newArray)
                                resolve(res)
                            }
                        })
                        .catch((err) => {
                            reject(err)
                        })
                })
            }
        },
        async setLuanguage(e) {
            const mainStore = useMainStore()

            let code = e.code === 'zh-hans' ? 'zh-Hans' : e.code
            gtagFun('type_SelectLanguage')
            localStorage.setItem('languageId', e.id)
            i18n.global.locale.value = code
            this.setLang(e.code)
            this.setActiveLang(e.name)
            await this.getLanguageDetailDingStyle({
                merchantId: mainStore.merchantInfo.merchantId,
                isFirst: e.isFirst
            })
            if (e.needUpdate) {
                const globalStore = useGlobalStore()
                await globalStore.getProductMsg(mainStore.mId)
            }
        }
    },
    persist: {
        key: 'fronteats-language',
        storage: localStorage
    }
})
