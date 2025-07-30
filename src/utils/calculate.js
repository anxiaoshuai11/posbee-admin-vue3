import Big from 'big.js';

// * 100
export function multiply100(num) {
    if (typeof num !== 'number') {
        return 0;
    }
    let hundred = new Big(100);
    let price = new Big(num);
    return Number(price.times(hundred));
}

// / 100
export function divide100(num) {
    if (typeof num !== 'number') {
        return 0;
    }
    let hundred = new Big(100);
    let price = new Big(num);
    return Number(price.div(hundred));
}

// 显示金额处理
export function dealPrice(price) {
    try {
        if (typeof price !== 'number') {
            return '$0.00';
        }
        return (price < 0 ? '-$' : '$') + divide100(Math.abs(price)).toFixed(2);
    } catch {
        return '$0.00';
    }
}

// 显示小数点后n位
export function decimalDisplay(num, n) {
    const prevRM = Big.RM; // 备份当前舍入模式
    Big.RM = 0; // 临时设置为 RoundDown（截断）

    const price = new Big(num); //（截断而不是四舍五入）
    const result = price.toFixed(n);
    Big.RM = prevRM; // 恢复原来的舍入模式
    return result;
}
