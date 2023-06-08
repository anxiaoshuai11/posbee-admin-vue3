/**
*@author: Jarvan
*@date: 2023-06-08 09:15:22
*@description: 限制input只能输入整正整数和小数
*@param: event对象；输入的值,与@keydown="keyDownFun"一起使用
*/
export function positiveInteger(event, val) {
    // 获取用户按下的键码
    const key = event.key;

    // 允许数字、小数点、退格、删除和箭头键
    if (!/^[0-9.]$/.test(key) && key !== "Backspace" && key !== "Delete" && key !== "ArrowLeft" && key !== "ArrowRight") {
        // 阻止默认事件和传播
        event.preventDefault();
        event.stopPropagation();
    }

    // 只允许一个小数点且小数点后不超过两位
    if (key === "." && val.includes(".")) {
        event.preventDefault();
        event.stopPropagation();
    } else if (/\.\d{2}$/.test(val) && key !== "Backspace" && key !== "Delete") {
        event.preventDefault();
        event.stopPropagation();
    }
}
