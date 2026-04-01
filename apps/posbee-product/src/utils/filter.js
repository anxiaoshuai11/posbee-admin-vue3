import { orderStatus, orderType, payStatus, payType, gender } from './enumeration.js'

/**
 * 传入数字，返回对应订单状态
 */
export function orderStatusFilter(ordertype) {
    let status
    orderStatus().filter((type) => {
        if (type.key === ordertype) {
            status = type.value
        }
    })
    return status
}

/**
 * 传入数字，返回对应的订单类型
 */
export function orderTypeFilter(ordertype) {
    let type
    orderType().filter((v) => {
        if (v.key === ordertype) {
            type = v.value
        }
    })
    return type
}

/**
 * 传入数字，返回对应支付状态
 */
export function payStatusFilter(paystaus) {
    let status
    payStatus.filter((v) => {
        if (v.key === paystaus) {
            status = v.value
        }
    })
    return status
}

/**
 * 传入数字，返回对应支付类型
 */
export function payTypeFilter(paytype) {
    let type
    payType.filter((v) => {
        if (v.key === paytype) {
            type = v.value
        }
    })
    return type
}

/**
 * 格式化数字
 */
export function numberFilter(number, to) {
    if (!number) {
        return Number(0).toFixed(2)
    }
    let num = number * 1000
    if (Number.isNaN(num)) {
        num = 0
    }
    num = parseInt(num)
    return (Number(num) / 100000).toFixed(2)
}

/**
 * 格式化性别
 */
export function genderFilter(key) {
    if (!key) {
        return 'modify'
    }
    let [{ value }] = gender.filter((v) => v.key === key)
    return value
}
