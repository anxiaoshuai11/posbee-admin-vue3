import $store from '@/store/index';
import { intlTimeZonesOptions } from '../dictionary/timeZone';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';

// 加载插件
dayjs.extend(utc);
dayjs.extend(timezone);
/**
 *@author: Jarvan
 *@date: 2025-01-07 13:55:51
 *@description: 时间戳按店铺时区显示（默认是12小时制）开发中统一使用该方法，其他方法即将废弃
 *@param:
 */
export function intlDateTimeFormat({ timestamp, format = 'MM/dd/yyyy hh:mm:ss a', hour12 = true, zone }) {
    if (!timestamp) {
        return;
    }
    zone = zone || Number($store.state.user.timeZone);
    let timeZone = intlTimeZonesOptions.find((item) => item.offset === zone)?.label;
    const options = {
        timeZone: timeZone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: hour12
    };
    const formatter = new Intl.DateTimeFormat('en-US', options);
    const formattedDate = formatter.format(new Date(timestamp));
    if (hour12) {
        // 使用正则表达式提取格式化日期中的各个部分
        const [month, day, year, hour, minute, second, ampm] = formattedDate.match(/(\d{2})\/(\d{2})\/(\d{4}), (\d{2}):(\d{2}):(\d{2}) (\w{2})/).slice(1); // 提取出的部分
        // 组合成格式映射
        const formatMap = {
            yyyy: year,
            MM: month,
            dd: day,
            hh: hour,
            mm: minute,
            ss: second,
            a: ampm
        };
        // 用传入的 format 字符串进行替换
        return format.replace(/yyyy|MM|dd|hh|mm|ss|a/g, (match) => formatMap[match]);
    } else {
        // 24小时制的处理，不需要AM/PM部分
        const [month, day, year, hour, minute, second] = formattedDate.match(/(\d{2})\/(\d{2})\/(\d{4}), (\d{2}):(\d{2}):(\d{2})/).slice(1);
        // 组合成格式映射（24小时制，不需要AM/PM）
        const formatMap = {
            yyyy: year,
            MM: month,
            dd: day,
            hh: hour,
            mm: minute,
            ss: second
        };
        // 用传入的 format 字符串进行替换
        return format.replace(/yyyy|MM|dd|hh|mm|ss/g, (match) => formatMap[match]);
    }
}
window.Date.intlDateTimeFormat = intlDateTimeFormat;

/**
 *@author: Jarvan
 *@date: 2025-01-21 14:29:50
 *@description: 获取当前店铺时区的当前时间
 *@param:
 */
export function zoneDate(zone) {
    zone = zone || Number($store.state.user.timeZone);
    let timeZone = intlTimeZonesOptions.find((item) => item.offset === zone)?.label;
    return dayjs().tz(timeZone);
}
window.Date.zoneDate = zoneDate;

/**
 *@author: Jarvan
 *@date: 2023-03-16 11:08:49
 *@description:（废弃请勿使用） 时间格式化：12h制,会将设备时区转为商户时区，该方法已经被intlDateTimeFormat取代，已经废弃
 *@param:
 */
export function formatAMPM(timestamp, format = 'MM/dd/yyyy hh:mm AM/PM', zone) {
    if (!timestamp) {
        return;
    }
    let stamp = typeof timestamp === 'number' ? timestamp : timestamp.getTime();
    let date = new Date(setDateTimeZone(stamp, zone));
    let year = date.getFullYear();
    let month = (date.getMonth() + 1).toString().padStart(2, '0');
    let day = date.getDate().toString().padStart(2, '0');
    let hours = date.getHours();
    let ampm = hours >= 12 ? 'pm' : 'am';
    hours = hours % 12;
    hours = hours ? hours : '12';
    let minutes = date.getMinutes().toString().padStart(2, '0');
    let seconds = date.getSeconds().toString().padStart(2, '0');

    let formattedDate = format
        .replace('yyyy', year)
        .replace('yy', year.toString().substring(2))
        .replace('MM', month)
        .replace('dd', day)
        .replace('hh', hours.toString().padStart(2, '0'))
        .replace('mm', minutes)
        .replace('ss', seconds)
        .replace('am/pm', ampm)
        .replace('AM/PM', String(ampm).toLocaleUpperCase());

    return formattedDate;
}
/**
 *@author: Jarvan
 *@date: 2024-02-05 14:41:41
 *@description: 时间格式化：12h制,不会将设备时区转为商户时区,只对当前的电脑设备时间进行格式化(开发中统一使用该方法，其他方法即将废弃)
 *@param:
 */
export function noZoneFormatAMPM(timestamp, format = 'MM/dd/yyyy hh:mm AM/PM') {
    if (!timestamp) {
        return;
    }
    let date = new Date(timestamp);
    let year = date.getFullYear();
    let month = (date.getMonth() + 1).toString().padStart(2, '0');
    let day = date.getDate().toString().padStart(2, '0');
    let hours = date.getHours();
    let ampm = hours >= 12 ? 'pm' : 'am';
    hours = hours % 12;
    hours = hours ? hours : '12';
    let minutes = date.getMinutes().toString().padStart(2, '0');
    let seconds = date.getSeconds().toString().padStart(2, '0');

    let formattedDate = format
        .replace('yyyy', year)
        .replace('yy', year.toString().substring(2))
        .replace('MM', month)
        .replace('dd', day)
        .replace('hh', hours.toString().padStart(2, '0'))
        .replace('mm', minutes)
        .replace('ss', seconds)
        .replace('am/pm', ampm)
        .replace('AM/PM', String(ampm).toLocaleUpperCase());

    return formattedDate;
}

/**
 *@author:
 *@date: 2023-6-15
 *@description: 时间格式化：24h制(积分规则设置)
 *@param:
 */
export function format24AMPM(timestamp, format = 'MM/dd/yyyy hh:mm AM/PM') {
    if (!timestamp) {
        return;
    }
    const date = typeof timestamp === 'number' ? new Date(setDateTimeZone(timestamp)) : new Date(timestamp);
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    let hours = date.getHours();
    const ampm = hours >= 12 ? 'pm' : 'am';
    hours = hours || '00';
    const minutes = date.getMinutes().toString().padStart(2, '0');
    const seconds = date.getSeconds().toString().padStart(2, '0');

    const formattedDate = format
        .replace('yyyy', year)
        .replace('MM', month)
        .replace('dd', day)
        .replace('hh', hours.toString().padStart(2, '0'))
        .replace('mm', minutes)
        .replace('ss', seconds)
        .replace('am/pm', ampm)
        .replace('AM/PM', String(ampm).toLocaleUpperCase());

    return formattedDate;
}

/**
 *@author:
 *@date: 2023-07-24
 *@description: 计算时间范围,参照今天
 *@param:
 */
export function timeCount(beforeDay, afterDay) {
    const end = new Date(Date.timeZoneNow());
    const start = new Date(Date.timeZoneNow());
    start.setTime(start.getTime() - 3600 * 1000 * 24 * (afterDay - 1));
    end.setTime(end.getTime() - 3600 * 1000 * 24 * beforeDay);
    start.setHours(0, 0, 0, 0);
    end.setHours(23, 59, 59, 999);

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
 *@author: Jarvan
 *@date: 2023-03-16 11:09:06
 *@description: 格式化时间戳 yyyy-MM-dd hh:mm:ss
 *@param:
 */
export function dateFormate(timestamp, formate, zone) {
    let stamp = typeof timestamp === 'number' ? timestamp : timestamp.getTime();
    let date = new Date(setDateTimeZone(stamp, zone));
    const dic = {
        'M+': date.getMonth() + 1, // 月份
        'd+': date.getDate(), // 日
        'h+': date.getHours(), // 小时
        'm+': date.getMinutes(), // 分
        's+': date.getSeconds(), // 秒
        'q+': Math.floor((date.getMonth() + 3) / 3), // 季度
        S: date.getMilliseconds() // 毫秒
    };
    if (/(y+)/.test(formate)) {
        formate = formate.replace(RegExp.$1, `${date.getFullYear()}`.substr(4 - RegExp.$1.length));
    }
    for (const k in dic) {
        if (new RegExp(`(${k})`).test(formate)) formate = formate.replace(RegExp.$1, RegExp.$1.length == 1 ? dic[k] : `00${dic[k]}`.substr(`${dic[k]}`.length));
    }
    return formate;
}
/**
 *@author: Jarvan
 *@date: 2023-03-16 11:09:06
 *@description: 格式化时间戳 yyyy-MM-dd hh:mm:ss
 *@param:
 */
export function noZoneDateFormate(timestamp, formate) {
    let date = new Date(timestamp);
    const dic = {
        'M+': date.getMonth() + 1, // 月份
        'd+': date.getDate(), // 日
        'h+': date.getHours(), // 小时
        'm+': date.getMinutes(), // 分
        's+': date.getSeconds(), // 秒
        'q+': Math.floor((date.getMonth() + 3) / 3), // 季度
        S: date.getMilliseconds() // 毫秒
    };
    if (/(y+)/.test(formate)) {
        formate = formate.replace(RegExp.$1, `${date.getFullYear()}`.substr(4 - RegExp.$1.length));
    }
    for (const k in dic) {
        if (new RegExp(`(${k})`).test(formate)) formate = formate.replace(RegExp.$1, RegExp.$1.length == 1 ? dic[k] : `00${dic[k]}`.substr(`${dic[k]}`.length));
    }
    return formate;
}

/**
 *@author: Jarvan
 *@date: 2023-03-16 11:08:59
 *@description: 根据时间得出星期几
 *@param:
 */
export function getweekday(date) {
    const weekArray = new Array('日', '一', '二', '三', '四', '五', '六');
    // 注意此处必须是先new一个Date
    const week = weekArray[new Date(date).getDay()];
    return week;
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
    const today = new Date();
    const date = typeof timestamp === 'number' ? new Date(setDateTimeZone(timestamp)) : new Date(timestamp);
    return date.getDate() === today.getDate() && date.getMonth() === today.getMonth() && date.getFullYear() === today.getFullYear();
}

/**
 *@author: Jarvan
 *@date: 2024-02-04 17:32:19
 *@description: 将时间戳转为商户时区的时间提交给服务端
 *@param:
 */
export function getDateTimeZone(stamp, zone) {
    let timeZone = zone ? zone : Number($store.state.user.timeZone);
    let nowDate = new Date();
    const timezoneOffset = (-(nowDate.getTimezoneOffset() / 60) - timeZone) * 60 * 60 * 1000;

    return Number(stamp) + Number(timezoneOffset);
}
window.Date.getDateTimeZone = getDateTimeZone;
/**
 *@author: Jarvan
 *@date: 2024-02-04 17:32:44
 *@description: 将服务端的时间/当前时间戳转为商户所在时区
 *@param:有个场景可能存在问题，在夏令时的时候设置了一个营业时间，
 * 等到冬令时的时候，同样的时间戳在不同的时区显示的结果不一样，
 * 比如时间戳1730131200000，建议解析服务端时间戳的时候使用 最新的 intlDateTimeFormat 方法
 */
export function setDateTimeZone(stamp, zone) {
    let timeZone = zone ? zone : Number($store.state.user.timeZone);
    let nowDate = new Date();
    const timezoneOffset = (-(nowDate.getTimezoneOffset() / 60) - timeZone) * 60 * 60 * 1000;
    return Number(stamp) - Number(timezoneOffset);
}
window.Date.setDateTimeZone = setDateTimeZone;
/**
 *@author: Jarvan
 *@date: 2024-02-05 14:08:59
 *@description: 获取商户当前时区的时间（该方法已经废弃，已被 zoneDate 方法替代）
 *@param:
 */
window.Date.timeZoneNow = function () {
    return setDateTimeZone(Date.now());
};
/**
 *@author: Jarvan
 *@date: 2024-02-05 14:20:08
 *@description: 获取商户当前时区的时间
 *@param:
 */
window.TimeZoneDate = function (val, zone) {
    if ($store.state.user.timeZone) {
        if (typeof val === 'object') {
            return new Date(setDateTimeZone(val.getTime(), zone));
        }
        return new Date(setDateTimeZone(Date.now(), zone));
    } else {
        return new Date();
    }
};
/**
 *@author: Jarvan
 *@date: 2023-03-16 11:08:49
 *@description: 时间格式化：12h制
 *@param:
 */
export function formatAMPM2(timestamp, format = 'hh:mm AM/PM', zone) {
    if (!timestamp) {
        return;
    }
    let stamp = typeof timestamp === 'number' ? timestamp : timestamp.getTime();
    let date = new Date(setDateTimeZone(stamp, zone));

    let hours = date.getHours();
    let ampm = hours >= 12 ? 'pm' : 'am';
    hours = hours % 12;
    hours = hours ? hours : '12';
    let minutes = date.getMinutes().toString().padStart(2, '0');
    let seconds = date.getSeconds().toString().padStart(2, '0');

    let formattedDate = format.replace('hh', hours.toString().padStart(2, '0')).replace('mm', minutes).replace('ss', seconds).replace('am/pm', ampm).replace('AM/PM', String(ampm).toLocaleUpperCase());

    return formattedDate;
}
