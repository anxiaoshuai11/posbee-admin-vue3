import Big from 'big.js';

/**
 * 金额相关计算工具，使用 big.js 避免浮点误差。
 * 业务侧金额多为「分」等整数存储，展示或运算时需与「元」换算。
 */

/** 将数值乘以 100（如元转分），非 number 返回 0 */
export function multiply100(num) {
    if (typeof num !== 'number') {
        return 0;
    }
    let hundred = new Big(100);
    let price = new Big(num);
    return price.times(hundred);
}

/** 将数值除以 100 并保留两位小数（如分转元展示），非 number 返回 0 */
export function divide100(num) {
    if (typeof num !== 'number') {
        return 0;
    }
    let hundred = new Big(100);
    let price = new Big(num);
    return price.div(hundred).toFixed(2);
}

/**
 * 两数相加或相减
 * @param num1 被操作数
 * @param num2 加数或减数
 * @param type 为真时做加法，否则做减法
 */
export function addOrDecNum(num1, num2, type) {
    let val = new Big(num1);
    if (type) {
        return val.plus(num2);
    } else {
        return val.sub(num2);
    }
}

/** 两数相乘，任一非 number 返回 0 */
export function multiplyNum(num1, num2) {
    if (typeof num1 !== 'number' || typeof num2 !== 'number') {
        return 0;
    }
    let hundred = new Big(num1);
    let price = new Big(num2);
    return price.times(hundred);
}

/**
 * 将内部金额（分等整数）格式化为带 $ 的展示字符串，负数显示为 -$xx.xx
 */
export function dealPrice(price) {
    if (typeof price !== 'number') {
        return '$0';
    }
    return (price < 0 ? '-$' : '$') + divide100(Math.abs(price));
}

/** num1 / num2，返回 JS Number，任一非 number 返回 0 */
export function divideNums(num1, num2) {
    if (typeof num1 !== 'number' || typeof num2 !== 'number') {
        return 0;
    }
    let price1 = new Big(num1);
    let price2 = new Big(num2);
    return Number(price1.div(price2));
}
