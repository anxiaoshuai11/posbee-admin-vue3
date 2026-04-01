/**
 * 发送GA4自定义事件
 * @param {string} eventName - 事件名称
 * @param {string} parameter1 - 参数1
 */
export function gtagFun(parameter1) {
    gtag('event', 'AllEventsClick', {
        type: parameter1
    });
}
