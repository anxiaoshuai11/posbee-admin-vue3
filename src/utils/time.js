/**
 *@author: Jarvan
 *@date: 2023-03-16 11:08:49
 *@description: 时间格式化：12h制(开发中统一使用该方法，其他方法即将废弃)
 *@param:
 */
export function formatAMPM(timestamp, format='MM/dd/yyyy hh:mm AM/PM') {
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
  const date = new Date(timestamp)
  const year = date.getFullYear()
  const month = (date.getMonth() + 1).toString().padStart(2, '0')
  const day = date.getDate().toString().padStart(2, '0')
  let hours = date.getHours()
  const ampm = hours >= 12 ? 'pm' : 'am'
  hours = hours || '00'
  const minutes = date.getMinutes().toString().padStart(2, '0')
  const seconds = date.getSeconds().toString().padStart(2, '0')

  const formattedDate = format
      .replace('yyyy', year)
      .replace('MM', month)
      .replace('dd', day)
      .replace('hh', hours.toString().padStart(2, '0'))
      .replace('mm', minutes)
      .replace('ss', seconds)
      .replace('am/pm', ampm)
      .replace('AM/PM', String(ampm).toLocaleUpperCase())

  return formattedDate
}

/**
 *@author:
 *@date: 2023-07-24
 *@description: 计算时间范围,参照今天
 *@param:
 */
export function timeCount(beforeDay,afterDay) {
  const end = new Date();
  const start = new Date();
  start.setTime(start.getTime() - 3600 * 1000 * 24 * (afterDay-1));
  end.setTime(end.getTime() - 3600 * 1000 * 24 * beforeDay);
  start.setHours(0,0,0,0)
  end.setHours(23,59,59,999)

  return [start, end]
}

/**
*@author: Jarvan
*@date: 2023-03-16 11:09:13
*@description: 将字符串时间2022-11-28 08:59:23转为时间戳
*@param:
*/
export function timeStamp(val) {
  return new Date(String(val).replace(/-/g, '/')).getTime()
}
/**
*@author: Jarvan
*@date: 2023-03-16 11:09:06
*@description: 格式化时间戳 yyyy-MM-dd hh:mm:ss
*@param:
*/
export function dateFormate(date, formate) {
  const dic = {
    'M+': date.getMonth() + 1, // 月份
    'd+': date.getDate(), // 日
    'h+': date.getHours(), // 小时
    'm+': date.getMinutes(), // 分
    's+': date.getSeconds(), // 秒
    'q+': Math.floor((date.getMonth() + 3) / 3), // 季度
    S: date.getMilliseconds(), // 毫秒
  }
  if (/(y+)/.test(formate)) { formate = formate.replace(RegExp.$1, (`${date.getFullYear()}`).substr(4 - RegExp.$1.length)) }
  for (const k in dic) { if (new RegExp(`(${k})`).test(formate)) formate = formate.replace(RegExp.$1, (RegExp.$1.length == 1) ? (dic[k]) : ((`00${dic[k]}`).substr((`${dic[k]}`).length))) }
  return formate
}

/**
*@author: Jarvan
*@date: 2023-03-16 11:08:59
*@description: 根据时间得出星期几
*@param:
*/
export function getweekday(date) {
  const weekArray = new Array('日', '一', '二', '三', '四', '五', '六')
  // 注意此处必须是先new一个Date
  const week = weekArray[new Date(date).getDay()]
  return week
}

/**
 * 格式化秒
 * @param int  value 总秒数
 * @return string result 格式化后的字符串
 */
export function formatSeconds(value) {
  let theTime = parseInt(value)// 需要转换的时间秒
  let theTime1 = 0// 分
  let theTime2 = 0// 小时
  let theTime3 = 0// 天
  if (theTime > 60) {
    theTime1 = parseInt(theTime / 60)
    theTime = parseInt(theTime % 60)
    if (theTime1 > 60) {
      theTime2 = parseInt(theTime1 / 60)
      theTime1 = parseInt(theTime1 % 60)
      if (theTime2 > 24) {
        // 大于24小时
        theTime3 = parseInt(theTime2 / 24)
        theTime2 = parseInt(theTime2 % 24)
      }
    }
  }
  let result = ''
  if (theTime > 0) {
    result = `${parseInt(theTime)}秒`
  }
  if (theTime1 > 0) {
    result = `${parseInt(theTime1)}分${result}`
  }
  if (theTime2 > 0) {
    result = `${parseInt(theTime2)}时${result}`
  }
  if (theTime3 > 0) {
    result = `${parseInt(theTime3)}天${result}`
  }
  return result
}

/**
*@author: Jarvan
*@date: 2023-03-15 17:13:51
*@description: 判断时间戳是否是今天
*@param:
*/
export function isToday(timestamp) {
  const today = new Date()
  const date = new Date(timestamp)
  return (
    date.getDate() === today.getDate()
    && date.getMonth() === today.getMonth()
    && date.getFullYear() === today.getFullYear()
  )
}

// js将时间戳转为指定时区的时间并且显示12h格式
// function formatTimezone(timestamp, timezone) {
//   // 将时间戳转换为 Date 对象
//   var date = new Date(timestamp);
//
//   // 计算指定时区的偏移量（单位为分钟）
//   var offset = date.getTimezoneOffset() + timezone * 60;
//
//   // 计算指定时区的时间
//   var utcDate = new Date(date.getTime() + offset * 60 * 1000);
//
//   // 从 Date 对象中提取小时和分钟
//   var hours = utcDate.getHours();
//   var minutes = utcDate.getMinutes();
//
//   // 将小时转换为12小时制，并记录是上午还是下午
//   var ampm = hours >= 12 ? 'PM' : 'AM';
//   hours = hours % 12;
//   hours = hours ? hours : 12; // 将0转换为12
//
//   // 在小时数和分钟数小于10时，在前面添加0
//   hours = ("0" + hours).slice(-2);
//   minutes = ("0" + minutes).slice(-2);
//
//   // 返回格式化后的时间字符串
//   return hours + ":" + minutes + " " + ampm;
// }
//
// // 示例用法
// console.log(formatTimezone(1645586340000, 8)); // 输出 "05:39 PM"
