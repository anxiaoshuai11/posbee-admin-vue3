import $store from '@/store/index';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import isBetween from 'dayjs/plugin/isBetween';
import isoWeek from 'dayjs/plugin/isoWeek';

// 加载插件
dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(isBetween);
dayjs.extend(isoWeek);

// 设置输入时间为 America/Denver 时区
// const inputTime = "2026-03-08 02:25 AM";

// 将12小时制时间字符串转为dayjs对象
// const time24Hour = dayjs(inputTime, "MM/DD/YYYY hh:mm A").format("YYYY-MM-DD HH:mm:ss")
// 在 America/Denver 时区生成时间戳
// const timestamp = dayjs.tz(time24Hour, "America/New_York").valueOf();

// 将时间戳转换为格式化时间
// const formattedTime = dayjs(timestamp).tz("America/New_York").format("YYYY-MM-DD hh:mm A");

// console.log("Generated Timestamp:", timestamp,time24Hour); // 时间戳
// console.log("Formatted Time in America/Denver:", formattedTime); // 格式化时间

/**
 *@author: Jarvan
 *@date: 2025-01-07 13:55:51
 *@description: 时间戳按店铺时区显示（默认是12小时制）开发中统一使用该方法
 *@param:
 * format格式化的文档：https://dayjs.fenxianglu.cn/category/parse.html#%E5%AD%97%E7%AC%A6%E4%B8%B2-%E6%A0%BC%E5%BC%8F
 */
export function intlDateTimeFormat({ timestamp, format = 'MM/DD/YYYY hh:mm:ss A', zone }) {
    let timeZoneName = zone || $store.state.user.merchantDetail?.timeZoneName;
    if (!timestamp || !timeZoneName) {
        return;
    }
    return dayjs(timestamp).tz(timeZoneName).format(format);
}
window.Date.intlDateTimeFormat = intlDateTimeFormat;

/**
 * @author: Jarvan
 * @date: 2023-03-16 11:08:59
 * @description: 根据时间得出星期几
 * @param {string|Date} date - 日期字符串或日期对象
 * @returns {string} 星期几（中文）
 */
export function weekDay(date) {
    const list = ['日', '一', '二', '三', '四', '五', '六'];
    const weekIndex = dayjs(date).day();
    return list[weekIndex];
}
window.Date.weekDay = weekDay;

/**
 *@author: Jarvan
 *@date: 2025-01-21 14:29:50
 *@description: 获取当前店铺时区的当前时间,输出的不是时间戳
 *@param:
 */

export function zoneDate({ timestamp, zone } = {}) {
    let timeZoneName = zone || $store.state.user.merchantDetail?.timeZoneName;
    if (!timeZoneName) {
        return dayjs();
    }
    if (timestamp) {
        return dayjs(timestamp).tz(timeZoneName);
    }
    return dayjs().tz(timeZoneName);
}

window.Date.zoneDate = zoneDate;
/**
 * @description: 将指定日期时间转换为某个时区的时间戳
 * @param {string} date - 日期时间字符串（格式为 'YYYY/MM/DD HH:mm'）或时间戳（毫秒）
 * @param {string} format - 指定dayjs对字符串的解析格式，这个最好填写一下
 * @param {string} zone - 目标时区，例如 'America/New_York'
 * @returns {Object} 时间戳（毫秒）
 */
export function convertToTimeStringInTimezone({ timeString, format = 'MM/DD/YYYY hh:mm:ss A', zone }) {
    let timeZoneName = zone || $store.state.user.merchantDetail?.timeZoneName;
    if (!timeString || !timeZoneName) {
        return;
    }
    let newFormat = format.replace(/-/g, '/');
    let newTimeString = typeof timeString === 'string' ? timeString.replace(/-/g, '/') : timeString;
    let time24Hour = dayjs(newTimeString, newFormat).format('YYYY-MM-DD HH:mm:ss');
    return dayjs.tz(time24Hour, timeZoneName).valueOf();
    // return dayjs(timeString, format).tz(timeZoneName, true).valueOf();
}
window.Date.convertToTimeStringInTimezone = convertToTimeStringInTimezone;

/**
 * @description: 将时间戳格式化为指定格式的字符串（不带时区，可以用来对本地时间 new Date 进行格式化）
 * @param {number} timestamp - 时间戳（毫秒）
 * @param {string} [format='MM/dd/yyyy hh:mm A'] - 格式化字符串
 * @returns {string} 格式化后的时间字符串
 */
export function localTimeFormat(timestamp, format = 'MM/DD/YYYY hh:mm A') {
    if (timestamp) {
        return dayjs(timestamp).format(format);
    }
}
window.Date.localTimeFormat = localTimeFormat;

/**
 * @description: 将时间戳格式化为指定格式的字符串，并转换为目标时区的时间戳, 一般用于时间选择器
 * @param {number} timestamp - 时间戳（毫秒）
 * @param {string} [format='MM/DD/YYYY hh:mm:ss A'] - 格式化字符串
 * @param {string} [zone=$store.state.user.timeZoneName] - 目标时区
 * @returns {Object} 目标时区的时间戳
 */
export function localTimestampToTimezone({ timestamp, zone }) {
    let timeZoneName = zone || $store.state.user.merchantDetail?.timeZoneName;
    if (!timestamp) return;
    //多一个format是为了保证能转成24h制的
    const time24Hour = dayjs(timestamp).format('YYYY-MM-DD HH:mm:ss');
    return dayjs.tz(time24Hour, timeZoneName).valueOf();
    // return dayjs(localTimeString, format).tz(timeZoneName).valueOf();
}
window.Date.localTimestampToTimezone = localTimestampToTimezone;

/**
 * @author:
 * @date: 2023-07-24
 * @description: 计算时间范围，参照今天
 * @param {number} beforeDay - 往前推的天数
 * @param {number} afterDay - 往后推的天数
 * @returns {Date[]} 返回时间范围数组 [start, end]
 */
export function timeCount(beforeDay, afterDay, type = 'day') {
    const nowDate = zoneDate();
    // 计算开始时间：往前推 (afterDay - 1) 天，并设置为当天的开始时间 (00:00:00)
    let start = nowDate.subtract(afterDay - 1, type).startOf(type);
    // 计算结束时间：往前推 beforeDay 天，并设置为当天的结束时间 (23:59:59.999)
    let end = nowDate.subtract(beforeDay, type).endOf(type);
    start = intlDateTimeFormat({ timestamp: start.valueOf(), format: 'YYYY/MM/DD hh:mm:ss A' });
    end = intlDateTimeFormat({ timestamp: end.valueOf(), format: 'YYYY/MM/DD hh:mm:ss A' });
    return [start, end];
}

/**
 *@author: Jarvan
 *@date: 2023-03-16 11:09:13
 *@description: 将字符串时间2022-11-28 08:59:23转为时间戳
 *@param:
 */

export function timeStamp(val) {
    return new Date(String(val).replace(/-/g, '/')).getTime();
}

/**
 * 格式化秒
 * @param int  value 总秒数
 * @return string result 格式化后的字符串
 */
export function formatSeconds(value) {
    let theTime = parseInt(value); // 需要转换的时间秒
    let theTime1 = 0; // 分
    let theTime2 = 0; // 小时
    let theTime3 = 0; // 天
    if (theTime > 60) {
        theTime1 = parseInt(theTime / 60);
        theTime = parseInt(theTime % 60);
        if (theTime1 > 60) {
            theTime2 = parseInt(theTime1 / 60);
            theTime1 = parseInt(theTime1 % 60);
            if (theTime2 > 24) {
                // 大于24小时
                theTime3 = parseInt(theTime2 / 24);
                theTime2 = parseInt(theTime2 % 24);
            }
        }
    }
    let result = '';
    if (theTime > 0) {
        result = `${parseInt(theTime)}秒`;
    }
    if (theTime1 > 0) {
        result = `${parseInt(theTime1)}分${result}`;
    }
    if (theTime2 > 0) {
        result = `${parseInt(theTime2)}时${result}`;
    }
    if (theTime3 > 0) {
        result = `${parseInt(theTime3)}天${result}`;
    }
    return result;
}

/**
 *@author: Jarvan
 *@date: 2023-03-15 17:13:51
 *@description: 判断时间戳是否是今天
 *@param:
 */
export function isToday(timestamp) {
    let timeZoneName = $store.state.user.merchantDetail?.timeZoneName;
    if (!timestamp || !timeZoneName) return;
    const date = dayjs(timestamp).tz(timeZoneName);
    const today = dayjs().tz(timeZoneName);
    // 判断是否是同一天
    return date.isSame(today, 'day');
}

/**
 *@author: finor
 *@date: 2025-04-11 15:13:51
 *@description: 将其他周日期的的时间转为这周的日期 以今天为起始日期
 *@param: Object  目前对应接口数据 只处理对象格式
 *@param: startNum 从之前的几天开始 目前支持-6 -  6
 */
export function setOtherWeekToThisWeek(week, startNum = 0) {
    if (startNum < -6 || startNum > 6) {
        startNum = 0;
    }
    const currentWeek = zoneDate().isoWeekday() + startNum > 0 ? zoneDate().isoWeekday() + startNum : 7 + zoneDate().isoWeekday() + startNum;
    Object.keys(week).forEach((target) => {
        //转数组
        week[target].map((item) => {
            //通过dayNum计算相差天数
            const diff = currentWeek > item.dayNum ? item.dayNum + 7 - currentWeek : item.dayNum - currentWeek;
            item.startTime = setOtherTimeToToday(item.startTime, startNum).add(diff, 'day').valueOf();
            item.endTime = setOtherTimeToToday(item.endTime, startNum).add(diff, 'day').valueOf();
        });
    });
    return week;
}

/**
 *@author: finor
 *@date: 2025-04-09 17:13:51
 *@description: 将其他日期的的时间转为今天的时间
 *@param: timestamp
 */
export function setOtherTimeToToday(timestamp, startNum = 0) {
    let timeZoneName = $store.state.user.merchantDetail?.timeZoneName;
    const time = dayjs(timestamp).tz(timeZoneName);
    const day = time.format('YYYY-MM-DD');
    const targetHour = time.hour();
    const targetMinute = time.minute();
    const targetSecond = time.second();
    //如果日期为06-07 就设为明天的日期
    return day == '2024-06-07'
        ? zoneDate()
              .add(1 + startNum, 'day')
              .hour(targetHour)
              .minute(targetMinute)
              .second(targetSecond)
        : zoneDate().add(startNum, 'day').hour(targetHour).minute(targetMinute).second(targetSecond);
}

// 把秒数置为0
export function setSecondsToZero(timestamp) {
    return dayjs(timestamp).second(0).millisecond(0).valueOf();
}

/**
 * 将时间单位转换为秒
 * @param {number|null|undefined} value - 时间值
 * @param {string} unit - 时间单位，支持：'minute'(分钟)、'hour'(小时)、'day'(天)
 * @returns {number|null} 返回秒数，如果 value 为 null 或 undefined，返回 null
 * @example
 * convertToSeconds(5, 'minute') // 返回 300 (5分钟 = 300秒)
 * convertToSeconds(2, 'hour') // 返回 7200 (2小时 = 7200秒)
 * convertToSeconds(null, 'minute') // 返回 null
 */
export function convertToSeconds(value, unit = 'minute') {
    if (value === null || value === undefined) {
        return null;
    }

    const numValue = Number(value);
    if (isNaN(numValue)) {
        return null;
    }

    const unitMap = {
        minute: 60, // 1分钟 = 60秒
        hour: 3600, // 1小时 = 3600秒
        day: 86400 // 1天 = 86400秒
    };

    const multiplier = unitMap[unit] || unitMap.minute;
    return numValue * multiplier;
}

/**
 * 将秒转换为分钟（向下取整）
 * @param {number|null|undefined} seconds - 秒数
 * @returns {number|null} 返回分钟（向下取整），如果输入为 null/undefined/NaN 返回 null
 * @example
 * convertSecondsToMinutes(300) // 返回 5
 * convertSecondsToMinutes(350) // 返回 5
 * convertSecondsToMinutes(null) // 返回 null
 */
export function convertSecondsToMinutes(seconds) {
    if (seconds === null || seconds === undefined) {
        return null;
    }
    const num = Number(seconds);
    if (isNaN(num)) return null;
    return Math.floor(num / 60);
}
