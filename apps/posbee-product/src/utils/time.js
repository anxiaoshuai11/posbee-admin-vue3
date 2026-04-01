import dayjs from 'dayjs'
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore'
import customParseFormat from 'dayjs/plugin/customParseFormat'
import isBetween from 'dayjs/plugin/isBetween'
import duration from 'dayjs/plugin/duration'
import localizedFormat from 'dayjs/plugin/localizedFormat'
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter'
import advancedFormat from 'dayjs/plugin/advancedFormat'
import isoWeek from 'dayjs/plugin/isoWeek'
import calendar from 'dayjs/plugin/calendar'
import weekday from 'dayjs/plugin/weekday'
import isToday from 'dayjs/plugin/isToday'
import isTomorrow from 'dayjs/plugin/isTomorrow'
import utc from 'dayjs/plugin/utc'
import timezone from 'dayjs/plugin/timezone'
import { i18n } from '@/locale/index.js'

dayjs.extend(isSameOrBefore)
dayjs.extend(customParseFormat)
dayjs.extend(isBetween)
dayjs.extend(duration)
dayjs.extend(localizedFormat)
dayjs.extend(isSameOrAfter)
dayjs.extend(advancedFormat)
dayjs.extend(isoWeek)
dayjs.extend(calendar)
dayjs.extend(weekday)
dayjs.extend(isToday)
dayjs.extend(isTomorrow)
dayjs.extend(utc)
dayjs.extend(timezone)

export { dayjs }

const defaultTimeZoneName = 'America/New_York'

let _getTimeZoneName = () => defaultTimeZoneName

export function setTimeZoneGetter(fn) {
    _getTimeZoneName = fn
}

/**
 * 时间戳按店铺时区显示（默认是12小时制）
 */
export function intlDateTimeFormat({ timestamp, format = 'MM/DD/YYYY hh:mm:ss A', zone }) {
    let timeZoneName = zone || _getTimeZoneName() || defaultTimeZoneName
    if (!timestamp || !timeZoneName) {
        return dayjs()
    }
    return dayjs(timestamp).tz(timeZoneName).format(format)
}

/**
 * 获取当前店铺时区的当前时间或者传入一个时间戳解析成对应时区的时间
 */
export function zoneDate({ timestamp, zone } = {}) {
    let timeZoneName = zone || _getTimeZoneName() || defaultTimeZoneName
    if (!timeZoneName) {
        return dayjs()
    }
    if (timestamp) {
        return dayjs(timestamp).tz(timeZoneName)
    }
    return dayjs().tz(timeZoneName)
}

/**
 * 将指定日期时间转换为某个时区的时间戳
 */
export function convertToTimeStringInTimezone({ timeString, format = 'MM/DD/YYYY hh:mm:ss A', zone }) {
    let timeZoneName = zone || _getTimeZoneName() || defaultTimeZoneName
    if (!timeString || !timeZoneName) {
        return dayjs()
    }
    let newFormat = format.replace(/-/g, '/')
    let newTimeString = typeof timeString === 'string' ? timeString.replace(/-/g, '/') : timeString

    let time24Hour = dayjs(newTimeString, newFormat).format('YYYY-MM-DD HH:mm:ss')
    return dayjs.tz(time24Hour, timeZoneName).valueOf()
}

/**
 * 将时间戳格式化为指定格式的字符串（不带时区）
 */
export function localTimeFormat(timestamp, format = 'MM/DD/YYYY hh:mm A') {
    if (timestamp) {
        return dayjs(timestamp).format(format)
    }
}

/**
 * 将时间戳格式化为指定格式的字符串，并转换为目标时区的时间戳
 */
export function localTimestampToTimezone({ timestamp, zone }) {
    let timeZoneName = zone || _getTimeZoneName() || defaultTimeZoneName
    if (!timestamp) return
    const time24Hour = dayjs(timestamp).format('YYYY-MM-DD HH:mm:ss')
    return dayjs.tz(time24Hour, timeZoneName).valueOf()
}

export function timeStamp(val) {
    return new Date(String(val).replace(/-/g, '/')).getTime()
}

/**
 * 将传入的时间戳或dayjs对象修改为今天或指定时间的日期
 */
export function setDateToToday(time, current) {
    let dateStr = zoneDate({ timestamp: current }).format('YYYY-MM-DD')
    let timeStr = intlDateTimeFormat({ timestamp: time, format: 'HH:mm:ss' })
    return convertToTimeStringInTimezone({ timeString: `${dateStr} ${timeStr}`, format: 'YYYY-MM-DD HH:mm:ss' })
}

/**
 * 生成当前时间到最大时间之间的时间列表数组
 */
export function generateTimeList(startTime, endTime, increment, firstValue) {
    let timeZoneName = _getTimeZoneName() || defaultTimeZoneName
    if (!timeZoneName) {
        return
    }
    let currentTime = dayjs(startTime).tz(timeZoneName).add(firstValue, 'minute')
    const timeArray = []
    while (currentTime.isSameOrBefore(endTime)) {
        timeArray.push(currentTime.format('hh:mm A'))
        currentTime = currentTime.add(increment, 'minute')
    }
    return timeArray
}

/**
 * 判断日期是今天、明天还是其他日期
 */
export function handleDate(date, format = 'YYYY年M月D日hh:mm A') {
    const today = dayjs()
    const tomorrow = dayjs().add(1, 'day')
    let day = dayjs(date, format)
    if (day.isSame(today, 'day')) {
        return '今天' + day.format('hh:mm A')
    } else if (day.isSame(tomorrow, 'day')) {
        return '明天' + day.format('hh:mm A')
    }
    return day.format('M月D日 hh:mm A')
}

/**
 * 检查给定日期是今天还是明天
 */
export function checkTodayOrNextday(date, format) {
    let timeZoneName = _getTimeZoneName() || defaultTimeZoneName
    if (!timeZoneName) {
        return
    }
    let futureDate = dayjs(date).tz(timeZoneName)
    let today = dayjs().tz(timeZoneName)
    let tomorrow = dayjs().add(1, 'day').tz(timeZoneName)
    if (today.isSame(futureDate, 'day')) {
        return `${i18n.global.t('today')}` + ' ' + futureDate.format(format)
    }
    if (tomorrow.isSame(futureDate, 'day')) {
        return `${i18n.global.t('tomorrow')}` + ' ' + futureDate.format(format)
    }
    return futureDate.format(format)
}

/**
 * 获取当前星期对应的营业时间
 */
export function getCurrentWeekBusinessTime(businessTimeSettingVO, time = dayjs()) {
    const currentTime = dayjs(time)
    const { availableType, dayAvailableTimeVO, weekAvailableTimeVO } = businessTimeSettingVO
    if (availableType === 1) {
        return dayAvailableTimeVO
    }
    if (availableType === 2) {
        const week = currentTime.isoWeekday()
        return weekAvailableTimeVO[week]
    }
}

/**
 * 将转换为时区的时间处理回对应本机时区的时间
 */
export function returnTimeToLocal(time) {
    time = String(time).replace(/-/g, '/')
    return dayjs(time).utcOffset(0).valueOf()
}

/**
 * 将其他周日期的时间转为这周的日期
 */
export function setOtherWeekToThisWeek(week, startNum = 0) {
    if (startNum < -6 || startNum > 6) {
        startNum = 0
    }
    const currentWeek = zoneDate().isoWeekday() + startNum > 0 ? zoneDate().isoWeekday() + startNum : 7 + zoneDate().isoWeekday() + startNum
    Object.keys(week).forEach((target) => {
        week[target].map((item) => {
            const diff = currentWeek > item.dayNum ? item.dayNum + 7 - currentWeek : item.dayNum - currentWeek
            item.startTime = setOtherTimeToToday(item.startTime, startNum).add(diff, 'day').valueOf()
            item.endTime = setOtherTimeToToday(item.endTime, startNum).add(diff, 'day').valueOf()
        })
    })
    return week
}

/**
 * 将其他日期的时间转为今天的时间
 */
export function setOtherTimeToToday(timestamp, startNum = 0) {
    let timeZoneName = _getTimeZoneName() || defaultTimeZoneName
    const time = dayjs(timestamp).tz(timeZoneName)
    const day = time.format('YYYY-MM-DD')
    const targetHour = time.hour()
    const targetMinute = time.minute()
    const targetSecond = time.second()

    return day == '2024-06-07'
        ? zoneDate()
              .add(1 + startNum, 'day')
              .hour(targetHour)
              .minute(targetMinute)
              .second(targetSecond)
        : zoneDate().add(startNum, 'day').hour(targetHour).minute(targetMinute).second(targetSecond)
}
