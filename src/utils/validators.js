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

    // 允许数字、小数点、退格、删除和箭头键
    if (!/^[0-9.]$/.test(key) && key !== "Backspace" && key !== "Delete" && key !== "ArrowLeft" && key !== "ArrowRight") {
        // 阻止默认事件和传播
        event.preventDefault();
        event.stopPropagation();
    }

    // 只允许一个小数点且小数点后不超过两位,, 且如果光标在小数点后再阻止事件传播
    let decimalIndex = val.indexOf(".") // 小数点的位置
    let selectionStart = event.srcElement.selectionStart // 光标起始位置
    let selectionEnd = event.srcElement.selectionEnd // 光标结束位置

    if (key === "." && val.includes(".")) {
        event.preventDefault();
        event.stopPropagation();
    } else if (/\.\d{2}$/.test(val) && key !== "Backspace" && key !== "Delete" && key !== "ArrowLeft" && key !== "ArrowRight" && ((selectionStart > decimalIndex) && (selectionStart == val.length))) {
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
    if (!/^[0-9]$/.test(key) && key !== "Backspace" && key !== "Delete" && key !== "ArrowLeft" && key !== "ArrowRight") {
        // 阻止默认事件和传播
        event.preventDefault();
        event.stopPropagation();
    }
}

//只能输入数字和小数,小数后两位
export function priceLimit(value) {
    if ((/^\d+\.\d{3,}$/).test(value)) {
        value = value.slice(0, -1)
    }
    return String(value).replace(/[^\d.]/g, '')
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
