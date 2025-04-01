import Big from 'big.js';

// * 100
export function multiply100(num) {
    if (typeof num !== 'number') {
        return 0;
    }
    let hundred = new Big(100);
    let price = new Big(num);
    return price.times(hundred);
}

// / 100
export function divide100(num) {
    if (typeof num !== 'number') {
        return 0;
    }
    let hundred = new Big(100);
    let price = new Big(num);
    return price.div(hundred);
}

// 显示金额处理
export function dealPrice(price) {
    try {
        if (typeof price !== 'number') {
            return '$0';
        }
        return (price < 0 ? '-$' : '$') + divide100(Math.abs(price));
    } catch {
        return '$0';
    }
}
