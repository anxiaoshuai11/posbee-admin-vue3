import { defineStore } from 'pinia'
import { address_create, get_address_list } from '@/api/modules/address.js'

export const useAddressStore = defineStore('address', {
    state: () => ({
        deliveryAddress: {}
    }),
    getters: {},
    actions: {
        setDeliveryAddress(deliveryAddress) {
            this.deliveryAddress = deliveryAddress
        },
        async getDeliveryAddress() {
            const deliveryAddress = this.deliveryAddress
            if (JSON.stringify(deliveryAddress) === '{}') {
                return
            }
            await address_create(deliveryAddress)
        },
        async getAddressList() {
            try {
                const res = await get_address_list()
                let [value] = res.data.filter((v) => v.isDefault)
                if (!this.deliveryAddress && value) {
                    this.setDeliveryAddress(value)
                }
            } catch (error) {
                console.log('获取地址列表失败')
            }
        }
    },
    persist: {
        key: 'fronteats-address',
        storage: localStorage
    }
})
