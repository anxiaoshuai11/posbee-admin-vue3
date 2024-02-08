/**
 *@author: Jarvan
 *@date: 2023-04-19 20:24:37
 *@description: 按天和按周设置营业时间
 *@param:
 */

import {dateFormate, getDateTimeZone, setDateTimeZone} from '@/utils/time'

export const businessHours = {
    data() {
        return {
            //按天设置
            daySetTimeArr: [],
            //按周设置
            weekSetTimeArr: [],
            //临时的时区
            curTimeZone: null
        }
    },
    created() {
        this.initTimeFun()
    },
    methods: {
        //初始化时间
        initTimeFun() {
            this.daySetTimeArr = [
                {startTime: '11:00', endTime: '23:00'},
            ]
            this.weekSetTimeArr = [
                {
                    title: this.$t('Monday'),
                    i18Title: 'Monday',
                    dateOfWeek: 'Mon',
                    dayNum: 1,
                    status: true,
                    timeArr: [
                        {startTime: '11:00', endTime: '23:00'}
                    ],
                },
                {
                    title: this.$t('Tuesday'),
                    i18Title: 'Tuesday',
                    dateOfWeek: 'Tue',
                    dayNum: 2,
                    status: true,
                    timeArr: [
                        {startTime: '11:00', endTime: '23:00'}
                    ],
                },
                {
                    title: this.$t('Wednesday'),
                    i18Title: 'Wednesday',
                    dateOfWeek: 'Wed',
                    dayNum: 3,
                    status: true,
                    timeArr: [
                        {startTime: '11:00', endTime: '23:00'}
                    ],
                },
                {
                    title: this.$t('Thursday'),
                    i18Title: 'Thursday',
                    dateOfWeek: 'Thur',
                    dayNum: 4,
                    status: true,
                    timeArr: [
                        {startTime: '11:00', endTime: '23:00'}
                    ],
                },
                {
                    title: this.$t('Friday'),
                    i18Title: 'Friday',
                    dateOfWeek: 'Fri',
                    dayNum: 5,
                    status: true,
                    timeArr: [
                        {startTime: '11:00', endTime: '23:00'}
                    ],
                },
                {
                    title: this.$t('Saturday'),
                    i18Title: 'Saturday',
                    dateOfWeek: 'Sat',
                    dayNum: 6,
                    status: true,
                    timeArr: [
                        {startTime: '11:00', endTime: '23:00'}
                    ],
                },
                {
                    title: this.$t('Sunday'),
                    i18Title: 'Sunday',
                    dateOfWeek: 'Sun',
                    dayNum: 7,
                    status: true,
                    timeArr: [
                        {startTime: '11:00', endTime: '23:00'}
                    ],
                },
            ]
        },
        //按天
        setDayAvailableTimeVO(dayAvailableTimeVO) {
            if (!dayAvailableTimeVO) {
                return
            }
            this.daySetTimeArr = dayAvailableTimeVO?.map(item => {
                let startTime = dateFormate(item.startTime, 'hh:mm', this.curTimeZone)
                let endTime = dateFormate(item.endTime, 'hh:mm', this.curTimeZone)

                return {
                    ...item,
                    startTime,
                    endTime,
                }
            })
        },
        //按周
        setWeekAvailableTimeVO(weekAvailableTimeVO) {
            if (!weekAvailableTimeVO) {
                return
            }

            let weekSetTimeArr = [
                {title: this.$t('Monday'), i18Title: 'Monday', dateOfWeek: 'Mon', dayNum: 1, status: false, timeArr: []},
                {title: this.$t('Tuesday'), i18Title: 'Tuesday', dateOfWeek: 'Tue', dayNum: 2, status: false, timeArr: []},
                {title: this.$t('Wednesday'), i18Title: 'Wednesday', dateOfWeek: 'Wed', dayNum: 3, status: false, timeArr: []},
                {title: this.$t('Thursday'), i18Title: 'Thursday', dateOfWeek: 'Thur', dayNum: 4, status: false, timeArr: []},
                {title: this.$t('Friday'), i18Title: 'Friday', dateOfWeek: 'Fri', dayNum: 5, status: false, timeArr: []},
                {title: this.$t('Saturday'), i18Title: 'Saturday', dateOfWeek: 'Sat', dayNum: 6, status: false, timeArr: []},
                {title: this.$t('Sunday'), i18Title: 'Sunday', dateOfWeek: 'Sun', dayNum: 7, status: false, timeArr: []},
            ]
            this.weekSetTimeArr = weekSetTimeArr.map(week => {
                //weekAvailableTimeVO[week.dayNum]获取当前的星期对应的数据
                //判断是否开启
                if (weekAvailableTimeVO[week.dayNum]) {
                    week.status = weekAvailableTimeVO[week.dayNum][0]?.status === 1
                }
                //时间的数组
                week.timeArr = weekAvailableTimeVO[week.dayNum]?.map(obj => {
                    let startTime = dateFormate(obj.startTime, 'hh:mm', this.curTimeZone)
                    let endTime = dateFormate(obj.endTime, 'hh:mm', this.curTimeZone)

                    return {
                        ...obj,
                        startTime,
                        endTime
                    }
                })
                if (week.timeArr?.length === 0) {
                    week.timeArr = [{startTime: '11:00', endTime: '23:00'}]
                }
                return week
            })
        },
        //按天
        getDayBusiness() {
            const {daySetTimeArr} = this
            let today = dateFormate(new Date(), 'yyyy/MM/dd')
            return daySetTimeArr.map(item => {
                let startTime = getDateTimeZone(new Date(`${today} ${item.startTime}`).getTime(), this.curTimeZone)
                let endTime = getDateTimeZone(new Date(`${today} ${item.endTime}`).getTime(), this.curTimeZone)
                return {
                    ...item,
                    dateOfWeek: 'day',
                    dayNum: 0,
                    status: 1,
                    startTime,
                    endTime
                }
            })
        },
        getWeekBusiness() {
            const {weekSetTimeArr} = this
            let today = dateFormate(new Date(), 'yyyy/MM/dd')
            let businessTimeList = []

            weekSetTimeArr.map(obj => {
                obj.timeArr.map(item => {
                    let startTime = getDateTimeZone(new Date(`${today} ${item.startTime}`).getTime(), this.curTimeZone)
                    let endTime = getDateTimeZone(new Date(`${today} ${item.endTime}`).getTime(), this.curTimeZone)

                    businessTimeList.push({
                        ...item,
                        title: obj.title,
                        i18Title: obj.i18Title,
                        dateOfWeek: obj.dateOfWeek,
                        dayNum: obj.dayNum,
                        status: obj.status ? 1 : 0,
                        startTime,
                        endTime
                    })
                })
            })
            return businessTimeList
        },
    }
}
