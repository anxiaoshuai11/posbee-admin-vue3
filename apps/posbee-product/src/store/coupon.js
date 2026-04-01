import { defineStore } from 'pinia'
import { get_coupon_list, get_available_coupon_list } from '@/api/modules/coupon.js'
import { useMainStore } from '@/store/index.js'

export const useCouponStore = defineStore('coupon', {
    state: () => ({
        // 优惠券列表
        couponList: [],
        // 验证通过的优惠券信息
        couponInfo: null
    }),
    getters: {},
    actions: {
        setCouponList(couponList) {
            this.couponList = couponList
        },
        setCouponInfo(couponInfo) {
            this.couponInfo = couponInfo
        },
        getCoupon(merchantId) {
            console.log('getCoupon列表')
            const mainStore = useMainStore()

            return new Promise((resolve, reject) => {
                const id = merchantId ?? mainStore.merchantInfo.merchantId
                get_coupon_list(id)
                    .then((res) => {
                        if (res.code == '200') {
                            this.setCouponList(res.data)
                        }
                        resolve(res)
                    })
                    .catch((err) => {
                        reject(err)
                    })
            })
        },
        getUsabledCoupon({ total, userId }) {
            const mainStore = useMainStore()

            const id = mainStore.merchantInfo.merchantId
            const params = {
                amount: total == 0 ? -1 : total,
                merchantId: id,
                userId: userId
            }
            return new Promise((resolve, reject) => {
                get_available_coupon_list(params)
                    .then((res) => {
                        if (res.code == '200') {
                            this.setCouponList(res.data)
                        }
                        resolve(res)
                    })
                    .catch((err) => {
                        reject(err)
                    })
            })
        }
    },
    persist: {
        key: 'fronteats-coupon',
        storage: localStorage
    }
})
