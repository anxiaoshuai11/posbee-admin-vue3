export function identical(dish1, dish2) {
    if (dish1.menuType !== dish2.menuType) return false
    if (dish1.menuMealId !== dish2.menuMealId) return false
    if (dish1.specificationId !== dish2.specificationId) return false
    if (!compareArrays(dish1.modifierDTOList, dish2.modifierDTOList)) return false
    if (dish1.note !== dish2.note) return false
    if (dish1.paymentCurrency != dish2.paymentCurrency) return false
    if (dish1.spendRewardId !== dish2.spendRewardId) return false
    return true
}

export function compareArrays(arr1, arr2) {
    if (!arr1 && !arr2) return true
    if (!arr1 || !arr2) return false
    if (arr1.length !== arr2.length) return false

    const sortedArr1 = [...arr1].sort((a, b) => a.modifierId - b.modifierId)
    const sortedArr2 = [...arr2].sort((a, b) => a.modifierId - b.modifierId)

    for (let i = 0; i < sortedArr1.length; i++) {
        if (sortedArr1[i].modifierId !== sortedArr2[i].modifierId || sortedArr1[i].quantity !== sortedArr2[i].quantity) {
            return false
        }
    }
    return true
}

export function repetitionValue(meal) {
    if (meal.modifierAvailableVOList) {
        meal.modifierDTOList = meal.modifierAvailableVOList
            .map((item) => {
                let newVal
                let [val] = meal.modifierDTOList.filter((val) => val.modifierId === item.modifierId)
                newVal = { ...val, ...newVal, modifierStatus: item.modifierStatus, name: item.name, price: item.price }
                return JSON.stringify(newVal) !== '{}' ? newVal : null
            })
            .filter((v) => v)
    } else {
        meal.modifierDTOList = []
    }

    if (meal.repertoryType === 2 && meal.usableSaleNum > 0) {
        meal.quantity = meal.quantity > meal.usableSaleNum ? meal.usableSaleNum : meal.quantity
        if (meal.mealStatus !== 4 && meal.mealStatus !== 7 && meal.mealStatus !== 8) {
            meal.mealStatus = 0
        }
    }

    let discount = calculateTotalPrice(meal.price, [], meal.getOneOrderItemDTO?.quantity || 0)
    let sum = calculateTotalPrice(meal.price, meal.modifierDTOList, meal.quantity) - discount
    meal.totalPrice = sum
    return meal
}

export function calculateTotalPrice(price, modifierDTOList, number) {
    let sum = price
    if (modifierDTOList.length !== 0) {
        sum += modifierDTOList.reduce((prc, cur) => prc + cur.price * cur.quantity, 0)
    }
    return sum * number
}

export function setCartMark(text) {
    // In Vue3 standard web app, badge is handled by TabBar component
}

export function removeCartMark() {
    // In Vue3 standard web app, badge is handled by TabBar component
}

export function reversedString(string) {
    return string.split('').reverse().join('')
}

export function filterLocal(url, list) {
    const domainList = list || ['test.zbs.fronttab.com', 'dev.zbs.fronttab.com', 'localhost']
    return /^(\d{1,3}\.){3}\d{1,3}$/.test(url) || domainList.some((item) => item == url)
}

export function deepClone(obj, hash = new WeakMap()) {
    if (obj === null) return null
    if (obj instanceof Date) return new Date(obj)
    if (obj instanceof RegExp) return new RegExp(obj)
    if (typeof obj !== 'object') return obj
    if (hash.has(obj)) return hash.get(obj)
    let cloneObj = new obj.constructor()
    hash.set(obj, cloneObj)
    for (let key in obj) {
        if (obj.hasOwnProperty(key)) {
            cloneObj[key] = deepClone(obj[key], hash)
        }
    }
    return cloneObj
}

export function phoneFormat(val) {
    if (val) {
        if (val.length < 4) return ` (${val.substring(0, 3)})`
        else if (val.length <= 6) return ` (${val.substring(0, 3)}) ${val.substring(3, 6)}`
        else return ` (${val.substring(0, 3)}) ${val.substring(3, 6)}-${val.substring(6, val.length)}`
    }
}

export function prePage() {
    const pages = window.history
    if (pages.length > 1) {
        window.history.back()
    }
}

export function formatNumber(number) {
    number = Number(number)
    let precision = 2
    if (Math.floor(number) === number) precision = 0
    else if (number.toFixed(1) === number.toFixed(0)) precision = 1
    return parseFloat(number.toFixed(precision)).toString()
}
