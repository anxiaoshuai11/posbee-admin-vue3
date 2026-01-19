//多语言替换{xxx}，例如：确认取消{customer_name}的预约？
//颜色+文字替换ex：    langReplace($t('newTotalImportItems'), [
//                      { num: result.successCount, changeColor: true, color: 'red' },
//                      { double: result.successCount > 1 ? 's' : '', changeColor: false }
//                      ])
export function langReplace(text, variable) {
    if (typeof variable === 'string') {
        return text.replace(/{[^>]+?}/, variable);
    }
    //如果是数组则要替换多个
    if (variable instanceof Array) {
        let str = text;
        variable.forEach((item) => {
            // 如果数组元素是对象且包含 changeColor 和 color 属性，则使用带颜色的替换方式
            if (typeof item === 'object' && item !== null) {
                // 遍历对象的所有键（除了 changeColor 和 color）
                Object.keys(item).forEach((key) => {
                    if (key === 'changeColor' || key === 'color') {
                        return;
                    }

                    const value = item[key];
                    const changeColor = item.changeColor;
                    const color = item.color;

                    // 匹配占位符 {key}
                    const regex = new RegExp(`{${key}}`, 'g');

                    if (changeColor && color) {
                        // 需要添加颜色，使用 style 属性
                        str = str.replace(regex, `<text class="internal-text" style="color: ${color}">${value}</text>`);
                    } else {
                        // 不需要颜色，直接替换
                        str = str.replace(regex, value);
                    }
                });
            } else {
                // 非对象类型，使用原来的替换方式
                str = str.replace(/{[^>]+?}/, item);
            }
        });
        return str;
    }

    if (typeof variable === 'object') {
        let str = text;
        // 遍历对象的所有键值对
        Object.keys(variable).forEach((key) => {
            // 使用正则表达式替换对应的占位符
            const regex = new RegExp(`{${key}}`, 'g');
            str = str.replace(regex, variable[key]);
        });
        return str;
    }
}

//多语言替换{xxx}，例如：确认取消{customer_name}的预约？  ==>加颜色标注
export function langReplaceColor(text, variable) {
    if (typeof variable === 'string') {
        return text.replace(/{[^>]+?}/, `<text class="internal-text">${variable}</text>`);
    }
    //如果是数组则要替换多个
    if (variable instanceof Array) {
        let str = text;
        variable.map((item) => {
            str = str.replace(/{[^>]+?}/, `<text class="internal-text">${item}</text>`);
        });
        return str;
    }
}

// 多语言字符串拼接
// 一般用于输入框：‘请输入’ 与 labelName ‘xxx’ 拼接
export function stringJoint(text1 = '', text2 = '', text3 = '') {
    return text1 + text2 + text3;
}

/**
 *@author: Jarvan
 *@date: 2023-05-04 16:22:19
 *@description: 防抖函数
 *@param:
 */
var timer;

export function debounceFun(fn, delay = 500) {
    // 闭包
    return function () {
        // 考虑作用域，上下文环境，apply需要用到this对象
        var th = this;
        // 接收的参数用 ES6 中的 rest 参数统一存储到变量 args 中。arguments就是传入的参数数组,而且个数可以不确定的传回给fn（不确定函数到底有多少个参数，用arguments来接收）
        var args = arguments;
        // 判断还在定时，说明当前正在一个计时过程中，并且又触发了相同事件。所以要取消当前的计时，重新开始计时
        if (timer) {
            clearTimeout(timer);
        }
        timer = setTimeout(function () {
            timer = null;
            // 执行方法
            fn.apply(th, args);
        }, delay);
    };
}

/**
 *@author: Jarvan
 *@date: 2023-05-04 16:22:08
 *@description: 节流函数
 *@param:
 */
var timer = null;
var startTime = Date.now();

export function throttleFun(func, delay = 1000) {
    return function () {
        // 结束时间
        var curTime = Date.now();
        // 间隔时间 = 延迟的时间 - （结束时间戳 - 开始时间戳）
        var interval = delay - (curTime - startTime);
        var th = this;
        var args = arguments;
        clearTimeout(timer);
        if (interval <= 0) {
            // 证明可以触发了
            func.apply(th, args);
            // 重新计算开始时间
            startTime = Date.now();
        } else {
            // 继续等待
            timer = setTimeout(func, interval);
        }
    };
}

// 字典回显
export function selectDictLabel(datas, val) {
    if (val == null) {
        return '';
    }
    let actions = [];
    Object.keys(datas).some((key) => {
        if (datas[key].value == '' + val) {
            actions.push(datas[key].label);
            return true;
        }
    });
    if (actions.length === 0) {
        actions.push(val);
    }
    return actions.join('');
}

// 金额转化 分
export function formatBy100(value, dig = 10) {
    return parseFloat((value * 100).toFixed(dig));
}

// 金额转化 分
export function except100(value, dig = 10) {
    return parseFloat((value / 100).toFixed(dig));
}

export function reversedString(string) {
    // 使用split、reverse和join方法来翻转字符串
    return string.split('').reverse().join('');
}
export function checkChange(parentChecks, childChecks) {
    let checked = false;
    let indeterminate = false;
    if (childChecks.length) {
        //半选中状态
        if (childChecks.some((id) => parentChecks.includes(id))) {
            checked = false;
            indeterminate = true;
        }
        //全部选中
        if (childChecks.every((id) => parentChecks.includes(id))) {
            checked = true;
            indeterminate = false;
        }
    }
    return { checked, indeterminate };
}

//随机生成字符串
export function getRandomKey(num) {
    let captcha = '';
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    const charLength = chars.length;

    for (let i = 0; i < num; i++) {
        captcha += chars.charAt(Math.floor(Math.random() * charLength));
    }
    return captcha;
}
/**
 * 找到数组中的最小值和最大值（基于指定键）
 * @param array - 需要查找的数组
 * @param key - 要基于哪个键进行查找(必传)
 * @returns {{max: (*|null), min: (*|null)}}
 */
export function findMinMaxByKey(array, key) {
    if (array.length === 1) {
        return array[0];
    }
    if (!key) {
        throw new Error('key is required');
    }
    return array.reduce(
        (acc, cur) => {
            if (!acc.max || cur[key] > acc.max[key]) {
                acc.max = cur;
            }
            if (!acc.min || cur[key] < acc.min[key]) {
                acc.min = cur;
            }
            return acc;
        },
        { max: null, min: null }
    );
}

/**
 * 深拷贝（可用大多数类型的数据，包括数组、对象、日期、正则表达式等）
 * @param obj - 拷贝对象
 * @param hash - 使用递归和WeakMap实现
 * @returns {{max: (*|null), min: (*|null)}}
 * Finor huang
 * 2023-05-23 16:22:08
 */
export function deepClone(obj, hash = new WeakMap()) {
    if (obj === null) return null; // 如果是null或者undefined我就不进行拷贝操作
    if (obj instanceof Date) return new Date(obj);
    if (obj instanceof RegExp) return new RegExp(obj);
    // 可能是对象或者普通的值，如果是函数的话就不需要深拷贝
    if (typeof obj !== 'object') return obj;
    // 是对象的话就要进行深拷贝
    if (hash.has(obj)) return hash.get(obj); // 查哈希表，防止循环拷贝
    let cloneObj = new obj.constructor();
    // 找到的是所属类原型上的constructor，而原型上的 constructor 指向的是类本身
    hash.set(obj, cloneObj);
    for (let key in obj) {
        if (obj.hasOwnProperty(key)) {
            // 实现一个递归拷贝
            cloneObj[key] = deepClone(obj[key], hash);
        }
    }
    return cloneObj;
}

/**
 *@author: Jany
 *@date: 2023-07-08 16:47:19
 *@description: 复制文本
 *@param: succesText, errorText
 */
import i18n from '@/libs/i18n';
export function copyFun(url, succesText, errorText) {
    this.$copyText(url)
        .then(() => {
            this.$message.success(succesText ? succesText : i18n.t('copySuccess'));
        })
        .catch((err) => {
            this.$message.error(errorText ? errorText : i18n.t('copyFailed'));
        });
}
