import { defineStore } from 'pinia'
import { getIntegralRule, orderSettingBase } from '@/api/modules/order.js'
import { merchant_function } from '@/api/modules/home.js'
import { get_menu_setting_detail } from '@/api/modules/menu.js'
import { useMainStore } from '@/store/index.js'

const getDefaultState = () => {
    return {
        // 积分设置
        integralSettings: {},
         // 商家功能设置
        functionSwitch: {},
        // 订单基础设置
        orderBasicSettings: {},
         // 菜单设置
        menuSetting: {}
    }
}

export const useSettingStore = defineStore('setting', {
    state: () => getDefaultState(),
    getters: {},
    actions: {
        setIntegralSettings(integralSettings) {
            this.integralSettings = integralSettings
        },
        setFunctionSwitch(functionSwitch) {
            this.functionSwitch = functionSwitch
        },
        setOrderBasicSettings(orderBasicSettings) {
            this.orderBasicSettings = orderBasicSettings
        },
        setMenuSetting(menuSetting) {
            this.menuSetting = menuSetting
        },
        async getintegralSettings(merchantId) {
            try {
                const res = await getIntegralRule(merchantId)
                if (res.code == 200) {
                    this.setIntegralSettings(res.data)
                }
            } catch (e) {
                throw new Error(`获取积分配置失败${e}`)
            }
        },
        getMerchantFunction(merchantId) {
            const mainStore = useMainStore()

            return new Promise((resolve, reject) => {
                const Id = mainStore.merchantInfo.merchantId || merchantId
                merchant_function(Id)
                    .then((res) => {
                        this.setFunctionSwitch(res.data)
                        resolve(res)
                    })
                    .catch((err) => {
                        reject(err)
                    })
            })
        },
        async getOrderSettingBase(merchantId) {
            try {
                const mainStore = useMainStore()

                const finalMerchantId = mainStore.merchantInfo.merchantId || merchantId
                const res = await orderSettingBase({ merchantId: finalMerchantId })
                if (res.code == '200') {
                    this.setOrderBasicSettings(res.data)
                } else {
                    throw res
                }
            } catch (e) {
                console.log('error')
            }
        },
        getMenuSettingDetail(data) {
            return new Promise((resolve, reject) => {
                get_menu_setting_detail(data)
                    .then((res) => {
                        if (res.code === '200') {
                            this.setMenuSetting(res.data)
                            resolve(res)
                        }
                        reject(res)
                    })
                    .catch((error) => {
                        reject(error)
                    })
            })
        }
    },
    persist: {
        key: 'fronteats-setting',
        storage: localStorage
    }
})
