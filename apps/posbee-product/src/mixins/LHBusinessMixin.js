import { useMainStore } from '@/store'
import { useMerchaStore } from '@/store/mercha'
import { useSettingStore } from '@/store/setting'
import { WeekdayAbbr } from '@/utils/enumeration'
import { setDateToToday } from '@/utils/time'
import dayjs from 'dayjs'

export default {
    computed: {
        merchantInfo() { return useMainStore().merchantInfo },
        appointmentTime() { return useMerchaStore().appointmentTime },
        menuSetting() { return useSettingStore().menuSetting },
        isLHMenuOperating() {
            if (this.menuSetting.unsupportedDate?.some((item) => dayjs().isSame(item, 'day'))) return false
            if (this.appointmentTime) return this.isLhBusinessTime()
            return this.merchantInfo.lhtimeEnable
        }
    },
    methods: {
        isLhBusinessTime() {
            const appDay = dayjs(this.appointmentTime)
            const appWeek = appDay.isoWeekday()
            const { weekAvailableTimeVO } = this.menuSetting.businessTimeSettingVO ?? {}
            if (!weekAvailableTimeVO) return false
            const weekList = weekAvailableTimeVO[appWeek]
            if (!weekList || weekList.length === 0) return false
            return weekList.some((item) => appDay.isBetween(setDateToToday(item.startTime, appDay), setDateToToday(item.endTime, appDay)))
        },
        formatWeek(weekVO) {
            let weekDayList = []
            for (const key in weekVO) {
                if (weekVO[key][0]?.status) weekDayList.push(weekVO[key][0])
            }
            const groupedData = []
            let currentGroup = []
            for (let i = 0; i < weekDayList.length; i++) {
                currentGroup.push(weekDayList[i])
                const nextItem = weekDayList[i + 1]
                if (nextItem && weekDayList[i] && nextItem.dayNum - weekDayList[i].dayNum === 1 && this.sameHourMinute(nextItem.startTime, weekDayList[i].startTime) && this.sameHourMinute(nextItem.endTime, weekDayList[i].endTime)) continue
                else { groupedData.push(currentGroup); currentGroup = [] }
            }
            let arr = []
            const abbr = WeekdayAbbr()
            for (const dates of groupedData) {
                if (dates[0]) {
                    const daysCount = dates.length
                    const startDay = abbr[dates[0].dayNum]
                    const endDay = abbr[dates[dates.length - 1].dayNum]
                    const startTimeText = dayjs(dates[0].startTime).format('hh:mm A')
                    const endTimeText = dayjs(dates[0].endTime).format('hh:mm A')
                    if (daysCount === 1) arr.push(`${startDay} ${startTimeText}~${endTimeText}`)
                    else if (daysCount === 2) arr.push(`${startDay}、${endDay} ${startTimeText}~${endTimeText}`)
                    else if (daysCount > 2 && daysCount < 7) arr.push(`${startDay} to ${endDay} ${startTimeText}~${endTimeText}`)
                    else if (daysCount === 7) arr.push(`Daily ${startTimeText}~${endTimeText}`)
                }
            }
            return arr
        },
        sameHourMinute(t1, t2) {
            const d1 = new Date(t1), d2 = new Date(t2)
            return d1.getHours() === d2.getHours() && d1.getMinutes() === d2.getMinutes()
        }
    }
}
