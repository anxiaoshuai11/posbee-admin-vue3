/**
 *@author: Jarvan
 *@date: 2022-09-12 23:55:35
 *@description: 对url进行解析
 *@param:
 */
export function parseURLParams(url) {
    return new Promise((resolve, reject) => {
        const queryParams = {};
        // 正则匹配规则
        const reg = /([^?=&]+)=([^?=&]+)/g;
        // 利用replace替换
        url.replace(reg, function () {
            // 用伪数组进行键值对拼接
            queryParams[arguments[1]] = arguments[2];
        });
        // 返回参数键值对
        resolve(queryParams);
    });
}
