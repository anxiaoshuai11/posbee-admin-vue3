/**
 *@author: Jarvan
 *@date: 2023-06-08 09:15:22
 *@description: 限制input只能输入整正整数和小数后两位（一般试用于价格）
 *@param: event对象；输入的值,与@keydown=""一起使用
 *@param: val为输入框的值
 */
export function positiveIntegerFractionalPart(event, val) {
    // 获取用户按下的键码
    const key = event.key;
    let keyList = ['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight'];

    // 允许数字、小数点、退格、删除和箭头键
    if (!/^[0-9.]$/.test(key) && !keyList.includes(key)) {
        // 阻止默认事件和传播
        event.preventDefault();
        event.stopPropagation();
    }
    // 只允许一个小数点且小数点后不超过两位,, 且如果光标在小数点后再阻止事件传播
    let decimalIndex = String(val)?.indexOf('.'); // 小数点的位置
    let selectionStart = event.srcElement.selectionStart; // 光标起始位置
    let selectionEnd = event.srcElement.selectionEnd; // 光标结束位置
    if (key === '.' && val.includes('.')) {
        event.preventDefault();
        event.stopPropagation();
    } else if (/\.\d{2}$/.test(val) && !keyList.includes(key) && selectionStart > decimalIndex && selectionStart == val.length) {
        event.preventDefault();
        event.stopPropagation();
    }
}

/**
 *@author: Jarvan
 *@date: 2023-06-08 09:15:22
 *@description: 限制input只能输入整数
 *@param: event对象；输入的值,与@keydown=""一起使用
 */
export function positiveInteger(event) {
    // 获取用户按下的键码
    const key = event.key;
    // 允许数字、退格、删除和箭头键
    if (!/^[0-9]$/.test(key) && key !== 'Backspace' && key !== 'Delete' && key !== 'ArrowLeft' && key !== 'ArrowRight') {
        // 阻止默认事件和传播
        event.preventDefault();
        event.stopPropagation();
    }
}

//只能输入数字和小数,小数后两位
export function priceLimit(value) {
    if (/^\d+\.\d{3,}$/.test(value)) {
        value = value.slice(0, -1);
    }
    return String(value).replace(/[^\d.]/g, '');
}

//20位字母与数字的组合
export function codeLimit(value) {
    // 如果value的长度超过20，截断它
    if (value.length > 20) {
        value = value.slice(0, 20);
    }
    // 移除所有非字母数字字符
    return value.replace(/[^a-zA-Z0-9]/g, '');
}
/**
 *@author: Lanny
 *@date: 2024-03-15 17:26:22
 *@description: 限制input只能输入整正整数和小数后两位（一般试用于价格）
 *@param: item:对象；
 *@param: key：item的属性
 */
export function validatorNum(item, key, precision = 2) {
    setTimeout(() => {
        let value = item[key].trim();
        // 只允许输入数字和小数点，并且保留两位小数
        value = value.replace(/[^\d.]/g, ''); // 过滤非数字和小数点的字符
        value = value.replace(/^\./g, ''); // 如果小数点在第一位，则去除
        value = value.replace(/\.{2,}/g, '.'); // 限制只能输入一个小数点
        value = value.replace('.', '$#$').replace(/\./g, '').replace('$#$', '.'); // 防止多个小数点
        value = value.replace(new RegExp(`^(\\-)*(\\d+)\\.(\\d{${precision}}).*`), '$1$2.$3'); // 限制只能输入两位小数
        // 更新输入框对应的数组元素属性值
        item[key] = value;
    }, 0);
}

/**
 *@author: Lanny
 *@date: 2024-09-18 16
 *@description: 限制input只能输入正整数
 *@param: val:校验内容
 */
export function validatorInterger(val) {
    let value = val.trim();

    // 过滤掉所有非数字字符
    value = value.replace(/[^\d]/g, '');
    // 过滤掉所有0开头的字符串
    value = value.replace(/^0+/, '');

    // 如果输入为空，返回空字符串，否则返回过滤后的值
    return value;
}

// 正整数 不包含0
export function intergerNum(value) {
    if (isNaN(value) || !value) {
        return '';
    }
    if (value < 0) {
        value = Math.abs(value);
    }
    if (Number.isInteger(value)) {
        // 如果是整数，直接返回
        return value;
    } else {
        return parseInt(value);
    }
}
