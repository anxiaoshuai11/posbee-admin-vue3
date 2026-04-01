import { defineStore } from 'pinia'
import { onlineSettingDelivery, paymentSettingChannel } from '@/api/modules/order.js'
import { i18n } from '@/locale/index.js'
import { checkTodayOrNextday, generateTimeList, zoneDate, intlDateTimeFormat, convertToTimeStringInTimezone } from '@/utils/time.js'
import { get_merchant_id, get_online_setting } from '@/api/modules/home.js'
import dayjs from 'dayjs'
import { deepClone } from '@/utils/index'

import { useSettingStore } from '@/store/setting.js'
import { useMainStore } from '@/store/index.js'
import { useLanguageStore } from '@/store/language.js'

function createDayList(list) {
    let object = {}
    for (let i = 1; i < 8; i++) {
        object[i] = []
        list.map((item) => {
            object[i].push({
                startTime: item.startTime,
                endTime: item.endTime,
                dayNum: i
            })
        })
    }
    return setOtherWeekToThisWeek(object, -1)
}

function setOtherWeekToThisWeek(week, startNum = 0) {
    if (startNum < -6 || startNum > 6) {
        startNum = 0
    }
    const currentWeek = zoneDate().isoWeekday() + startNum > 0 ? zoneDate().isoWeekday() + startNum : 7 + zoneDate().isoWeekday() + startNum
    Object.keys(week).forEach((target) => {
        week[target].map((item) => {
            const diff = currentWeek > item.dayNum ? item.dayNum + 7 - currentWeek : item.dayNum - currentWeek
            item.startTime = getNoonTimestamp(item.startTime, diff, startNum)
            item.endTime = getNoonTimestamp(item.endTime, diff, startNum)
        })
    })
    return week
}

function getNoonTimestamp(time, diff, startNum) {
    const day = zoneDate({ timestamp: time }).format('YYYY-MM-DD')
    const targetHour = zoneDate({ timestamp: time }).hour() < 10 ? '0' + zoneDate({ timestamp: time }).hour() : zoneDate({ timestamp: time }).hour()
    const targetMinute = zoneDate({ timestamp: time }).minute() < 10 ? '0' + zoneDate({ timestamp: time }).minute() : zoneDate({ timestamp: time }).minute()
    const targetSecond = zoneDate({ timestamp: time }).second() < 10 ? '0' + zoneDate({ timestamp: time }).second() : zoneDate({ timestamp: time }).second()
    const date = zoneDate({ timestamp: convertToTimeStringInTimezone({ timeString: `${zoneDate().format('YYYY-MM-DD')} 12:00:00`, format: 'YYYY-MM-DD HH:mm:ss' }) })
        .add(day == '2024-06-07' ? diff + 1 + startNum : diff + startNum, 'day')
        .format('YYYY-MM-DD')
    const realTime = convertToTimeStringInTimezone({ timeString: `${date} ${targetHour}:${targetMinute}:${targetSecond}`, format: 'YYYY-MM-DD HH:mm:ss' })
    return realTime
}


function generateTimeListWithCurrentTime(startTime, endTime, intervalTime) {
    let currentTime = zoneDate()
    const increase = 15

    if (!startTime || !endTime) {
        return []
    }

    if (currentTime.isBetween(startTime, endTime)) {
        return generateTimeList(currentTime.valueOf(), endTime, increase, intervalTime + 15)
    }

    if (currentTime.isBefore(startTime)) {
        return generateTimeList(startTime, endTime, increase, intervalTime)
    }
}

function findItemInArray(array, currentIndex = 0, nextIndex = 1) {
    const arrayCopy = JSON.parse(JSON.stringify(array))
    let dayNum
    if (currentIndex == 7) {
        Object.keys(arrayCopy).forEach((index) => {
            arrayCopy[index].map((item) => {
                item.startTime = zoneDate({ timestamp: item.startTime }).add(1, 'week').valueOf()
                item.endTime = zoneDate({ timestamp: item.endTime }).add(1, 'week').valueOf()
            })
        })
    }
    dayNum = (zoneDate().isoWeekday() + currentIndex - 1) % 7 == 0 ? 7 : (zoneDate().isoWeekday() + currentIndex - 1) % 7
    if (arrayCopy.length === 0) {
        return undefined
    }

    const currentTime = zoneDate()
    const item = arrayCopy[dayNum]
    if (!item) {
        return currentIndex < 14 ? findItemInArray(arrayCopy, currentIndex + 1, nextIndex + 1) : null
    }
    const business = item.find((target) => {
        if (currentTime.isBetween(target.startTime, target.endTime) || currentTime.isBefore(target.startTime)) {
            return target
        }
    })
    if (currentIndex < 14 && !business) {
        return findItemInArray(arrayCopy, currentIndex + 1, nextIndex + 1)
    } else {
        return business
    }
}

export const useMerchaStore = defineStore('mercha', {
    state: () => ({
        mId: '',
        orderMode: 0,
        openingHours: {},
        appointmentTime: null,
        presenTime: null,
        deliverySetting: null,
        paymentSetting: null,
        weekAvailableTimeVO: null,
        takeoutTime: null,
        expectedPickupTime: null,
        timeListData: null,
        previewUrlParams: 0
    }),
    getters: {
        getBusinessStatus(state) {
            const settingStore = useSettingStore()
            const mainStore = useMainStore()

            const { startTime, endTime } = state.openingHours || {}
            const isMerchantOnlineOrdering = settingStore.functionSwitch?.merchantOnlineOrdering
            const isOnlineOrderEnabled = mainStore.merchantInfo.onlineOrderTimeEnable

            if (isMerchantOnlineOrdering === 0) {
                return `${i18n.global.t('restingStatus')}`
            }

            const { pauseBusinessType, recoverBusinessTime } = mainStore.merchantInfo
            let recoverBusinessTimeText = null

            if (pauseBusinessType === 1) {
                return `${i18n.global.t('restingStatus')}`
            }
            if (pauseBusinessType === 2 || pauseBusinessType === 3) {
                recoverBusinessTimeText = intlDateTimeFormat({ timestamp: recoverBusinessTime, format: 'M/D h:mm A' })
                return i18n.global.t('newOpenStatus', {xxx: recoverBusinessTimeText})
            }
            if (!startTime && !endTime) {
                return `${zoneDate().format('ddd')} ${i18n.global.t('notOperating')}`
            }
            const openingTime = isOnlineOrderEnabled ? endTime : startTime
            const statusDetail = isOnlineOrderEnabled ? i18n.global.t('newClosedStatus') : i18n.global.t('newOpenStatus')
            let dateText = intlDateTimeFormat({ timestamp: openingTime, format: 'MM/DD hh:mm A' })
            return isOnlineOrderEnabled ? i18n.global.t('newClosedStatus', {xxx:dateText}) : i18n.global.t('newOpenStatus',{xxx:dateText})
        },
        businessHours(state) {
            const mainStore = useMainStore()

            let weekAvailableTimeVO = this.resetWeekAvailableTimeVO ?? []
            const { pauseBusinessType, recoverBusinessTime } = mainStore.merchantInfo

            if (pauseBusinessType === 2) {
                const [item1] = weekAvailableTimeVO
                item1.forEach((item) => {
                    // find current business hour segment and modify start time
                })
                weekAvailableTimeVO.shift()
                weekAvailableTimeVO.unshift(item1)
            }

            if (pauseBusinessType === 3) {
                weekAvailableTimeVO.shift()
            }
            return weekAvailableTimeVO
                .map((item) => {
                    let isTime = item.map((item1) => generateTimeListWithCurrentTime(item1.startTime, item1.endTime, 10)).some((list) => list?.length)
                    if (!isTime) {
                        return null
                    }
                    return item.map((item1) => checkTodayOrNextday(item1.startTime, 'M/D'))[0]
                })
                .filter((item) => item)
        },
        resetWeekAvailableTimeVO(state) {
            const weekAvailableTimeVO = deepClone(state.weekAvailableTimeVO)

            Object.keys(weekAvailableTimeVO).forEach((index) => {
                weekAvailableTimeVO[index].map((item) => {
                    if (zoneDate({ timestamp: item.endTime }).isoWeekday() != item.dayNum) {
                        const timeString = zoneDate({ timestamp: item.startTime }).format('YYYY/MM/DD')
                        const dayNum = (item.dayNum + 1) % 7 == 0 ? 7 : (item.dayNum + 1) % 7
                        const endTime = convertToTimeStringInTimezone({ timeString: `${timeString} 23:59:59`, format: 'YYYY/MM/DD HH:mm:ss' })
                        const nextTimeString =
                            weekAvailableTimeVO[dayNum] && weekAvailableTimeVO[dayNum].length ? zoneDate({ timestamp: weekAvailableTimeVO[dayNum][0].startTime }).format('YYYY/MM/DD') : zoneDate()
                        const nextStartTime = convertToTimeStringInTimezone({ timeString: `${nextTimeString} 00:00:00`, format: 'YYYY/MM/DD HH:mm:ss' })
                        const endTimeFormat = zoneDate({ timestamp: item.endTime }).format('HH:mm:ss')
                        const target = {
                            startTime: nextStartTime,
                            endTime: convertToTimeStringInTimezone({ timeString: `${nextTimeString} ${endTimeFormat}`, format: 'YYYY/MM/DD HH:mm:ss' }),
                            dayNum
                        }
                        if (weekAvailableTimeVO[dayNum]) {
                            weekAvailableTimeVO[dayNum].unshift(target)
                        }

                        item.endTime = endTime
                    }
                })
            })
            const array = []
            for (let i = zoneDate().isoWeekday(); i < zoneDate().isoWeekday() + 7; i++) {
                const num = i % 7 == 0 ? 7 : i % 7
                array.push(weekAvailableTimeVO[num] ? weekAvailableTimeVO[num] : [{ dayNum: num }])
            }
            return array
        }
    },
    actions: {
        setMId(mId) {
            this.mId = mId
        },
        setOrderMode(mode) {
            this.orderMode = mode
        },
        setOpeningHours(openingHours) {
            this.openingHours = openingHours
        },
        setAppointmentTime(appointmentTime) {
            this.appointmentTime = appointmentTime
        },
        setPresenTime(presenTime) {
            this.presenTime = presenTime
        },
        setDeliverySetting(deliverySetting) {
            this.deliverySetting = deliverySetting
        },
        setPaymentSetting(paymentSetting) {
            this.paymentSetting = paymentSetting
        },
        setWeekAvailableTimeVO(weekAvailableTimeVO) {
            this.weekAvailableTimeVO = weekAvailableTimeVO
        },
        setTakeoutTime(takeoutTime) {
            this.takeoutTime = takeoutTime
        },
        setExpectedPickupTime(expectedPickupTime) {
            this.expectedPickupTime = expectedPickupTime
        },
        setTimeListData(timeListData) {
            this.timeListData = timeListData
        },
        setPreviewUrlParams(previewUrlParams) {
            this.previewUrlParams = previewUrlParams
        },
        async getMerchantId(mId) {
            try {
                const res = await get_merchant_id(mId)
                if (res.data.isDel == 1) {
                    window.location.href = '/accountCancel'
                }
                this.setMId(mId)
                const MEASUREMENT_ID = localStorage.getItem('MEASUREMENT_ID')
                localStorage.setItem('accountId', res.data.accountId)
                const stored = localStorage.getItem('pinia-main')
                const piniaMain = stored ? JSON.parse(stored) : {}
                gtag('js', new Date())
                gtag('config', MEASUREMENT_ID, {
                    debug_mode: true,
                    update: true,
                    mid: piniaMain?.mId,
                    accountId: localStorage.getItem('accountId'),
                    code: 'product',
                    codeType: 'ordering',
                    custom_map: {
                        dimension3: 'mid',
                        dimension4: 'code',
                        dimension5: 'codeType',
                        dimension6: 'accountId'
                    }
                })
                gtag('event', 'merchantFilter', { mid: piniaMain?.mId })
                gtag('event', 'codeFilter', { code: 'product' })
                gtag('event', 'codeTypeFilter', { codeType: 'ordering' })
                gtag('event', 'accountIdFilter', { accountId: localStorage.getItem('accountId') })
                return res
            } catch (error) {
                return error
            }
        },
        getOnlineSetting(merchantId) {
            const mainStore = useMainStore()
            const languageStore = useLanguageStore()

            return new Promise((resolve, reject) => {
                const id = merchantId ?? mainStore.merchantInfo.merchantId
                get_online_setting({ merchantId: id })
                    .then((res) => {
                        const { data, code } = res
                        if (code === '200') {
                            if (data.langOptionList && !languageStore.lang) {
                                let [langOption] = data.langOptionList
                                localStorage.setItem('languageId', langOption.id)
                            }
                            mainStore.setMerchantInfo(data)
                            this.fetchOpeningHours()
                        }
                        resolve(res)
                    })
                    .catch((err) => {
                        reject(err)
                    })
            })
        },
        fetchOpeningHours() {
            const mainStore = useMainStore()

            const { availableType, dayAvailableTimeVO, weekAvailableTimeVO } = mainStore.merchantInfo.businessTimeSettingVO
            let data = {}
            let weeklist = null
            if (availableType === 1) {
                weeklist = createDayList(dayAvailableTimeVO)
            } else {
                weeklist = setOtherWeekToThisWeek(weekAvailableTimeVO, -1)
            }
            data = findItemInArray(weeklist)
            this.setWeekAvailableTimeVO(weeklist)
            this.setOpeningHours(data)
        },
        async getDeliverySetting(merchantId) {
            try {
                const res = await onlineSettingDelivery(merchantId)
                if (res.code == 200) {
                    this.setDeliverySetting(res.data)
                }
            } catch (e) {
                throw new Error('获取商家外送配置失败', e)
            }
        },
        getPaymentSettingChannel(merchantId) {
            return new Promise(async (resolve, reject) => {
                try {
                    const res = await paymentSettingChannel(merchantId)
                    if (res.code == 200) {
                        this.setPaymentSetting(res.data)
                        resolve(res.data)
                    }
                } catch (e) {
                    console.log('获取支付方式失败')
                    reject()
                }
            })
        },
        getAppointmentTimeList(intervalTime) {
            const settingStore = useSettingStore()

            const { estimatesTime } = settingStore.orderBasicSettings
            const intervalDate = intervalTime || estimatesTime
            const weekAvailableTimeVO = this.resetWeekAvailableTimeVO
            let newArr = weekAvailableTimeVO
                ?.map((item) =>
                    item
                        .map((item1) => generateTimeListWithCurrentTime(item1.startTime, item1.endTime, intervalDate))
                        .flat()
                        .filter((item) => item)
                )
                .filter((item) => item.length)
            this.setTimeListData(newArr)
            return newArr
        }
    },
    persist: {
        key: 'fronteats-mercha',
        storage: localStorage
    }
})
