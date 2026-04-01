import { useMainStore } from '@/store'
import { repetitionValue, compareArrays, identical } from '@/utils/index.js'

export default {
    computed: {
        cart() { return useMainStore().cart },
        nonSaleTimeMenuList() {
            return this.cart.filter((item) => item.mealStatus === 7)
        }
    },
    methods: {
        filterAndSetCart(changeArr) {
            const mainStore = useMainStore()
            const newCart = this.cart.filter((item) =>
                changeArr.some((changeItem) => changeItem.mealId === item.mealId && changeItem.addTime === item.addTime && [0, 1, 2].includes(changeItem.mealStatus))
            )
            mainStore.setCartToStorage(newCart)
        },
        updateMenu(changeArr) {
            const mainStore = useMainStore()
            const newArr = this.cart
                .map((item) => {
                    const matchingObj = changeArr.find((val) => this.isEqual(val, item))
                    return repetitionValue({ ...item, ...matchingObj })
                })
                .filter((item) => item)
            mainStore.mergeDuplicates([...newArr])
        },
        isEqual(obj1, obj2) {
            return obj1.addTime === obj2.addTime
        },
        isFlavorEqual(params1, params2) {
            return compareArrays(params1.modifierAvailableVOList, params2.modifierDTOList)
        },
        getBogoNum(item) {
            let bogoNum = 0
            this.cart.map((tar) => {
                if (tar.specificationId === item.specificationId && !identical(tar, item) && tar.paymentCurrency != 2) {
                    if (tar.getOneOrderItemDTO && tar.getOneOrderItemDTO.quantity) bogoNum += tar.getOneOrderItemDTO.quantity
                }
            })
            if (item.getOneOrderItemDTO && item.getOneOrderItemDTO.bogoMax < bogoNum) bogoNum = item.getOneOrderItemDTO.bogoMax
            return bogoNum
        }
    }
}
