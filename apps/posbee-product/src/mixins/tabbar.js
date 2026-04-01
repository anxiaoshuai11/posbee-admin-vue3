import { useMainStore } from '@/store'
import { useSettingStore } from '@/store/setting'
import { useLanguageStore } from '@/store/language'

export default {
    data() {
        return {
            tabBarList: [
                { index: 0, iconPath: '/src/static/tabBar/home.png', selectedIconPath: '/src/static/tabBar/home_active.png', text: '%home%', pagePath: 'pos/home/home', visible: true },
                { index: 1, iconPath: '/src/static/tabBar/order.png', selectedIconPath: '/src/static/tabBar/order_active.png', text: '%orders%', pagePath: 'pos/myOrder/index', visible: true },
                { index: 2, iconPath: '/src/static/tabBar/reward.svg', selectedIconPath: '/src/static/tabBar/reward_active.svg', text: '%rewards%', pagePath: 'pos/reward/index', visible: true },
                { index: 3, iconPath: '/src/static/tabBar/mine.png', selectedIconPath: '/src/static/tabBar/mine_active.png', text: '%my%', pagePath: 'pos/mine/mine', visible: true }
            ]
        }
    },
    computed: {
        merchantInfo() { return useMainStore().merchantInfo },
        functionSwitch() { return useSettingStore().functionSwitch },
        uselanguageDiningList() { return useLanguageStore().uselanguageDiningList }
    },
    methods: {
        async getMerchantFunction(merchantId) { return useSettingStore().getMerchantFunction(merchantId) },
        async isCloseCart() {
            const { merchantId } = this.merchantInfo
            await this.getMerchantFunction(merchantId)
            const { onlineOrdering, merchantOnlineOrdering } = this.functionSwitch
            const hasDiningWays = this.uselanguageDiningList.length > 0 && onlineOrdering === 1 && merchantOnlineOrdering === 1
            if (!hasDiningWays) {
                const closeTab = [2]
                this.tabBarList.forEach((item, index) => {
                    if (closeTab.includes(index)) item.visible = false
                })
                const whiteList = ['/pos/home/home', '/pos/mine/mine']
                if (!whiteList.includes(this.$router.currentRoute.value.path)) {
                    this.$router.replace('/pos/home/home')
                }
            } else {
                this.tabBarList.forEach((item) => { item.visible = true })
            }
        }
    }
}
