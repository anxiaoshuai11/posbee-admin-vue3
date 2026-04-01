<template>
    <Modal v-model="visible">
        <template #content>
            <div class="modal-container">
                <div class="title">{{ $t('food.lunchHourSellingPeriod') }}</div>
                <ul>
                    <li v-for="item in businessList" :key="item">{{ item }}</li>
                </ul>
                <div v-if="isShowUnsupportedDate">
                    <div class="title">{{ $t('food.unsupportedDates') }}</div>
                    <ul>
                        <li>{{ invalidDates }}</li>
                    </ul>
                </div>
                <div v-if="isOrderAheadEnable">
                    <div class="title">{{ $t('food.advancedOrdering') }}</div>
                    <ul>
                        <li>{{ $t('feature.supportsAdvanceOrdering') }}</li>
                    </ul>
                </div>
            </div>
        </template>
        <template #footer>
            <u-button class="base cancelBtn" @click="close">{{ $t('gotIt') }}</u-button>
        </template>
    </Modal>
</template>
<script>
import { useMainStore } from '@/store'
import { WeekdayAbbr } from '@/utils/enumeration'
import dayjs from 'dayjs'
export default {
    name: 'LHTimeSaleDetailsModal',
    props: {
        menuSetting: {
            type: Object,
            default: () => {}
        }
    },
    data() {
        return {
            visible: false
        };
    },
    computed: {
        merchantInfo() { return useMainStore().merchantInfo },
        businessList() {
            const { weekAvailableTimeVO } = this.menuSetting?.businessTimeSettingVO ?? {};
            if (!weekAvailableTimeVO) return '';
            return this.formatWeek(weekAvailableTimeVO);
        },
        // 不可用日期
        invalidDates() {
            const unsupportedDate = this.menuSetting?.unsupportedDate ?? [];
            return unsupportedDate
                .map((item) => {
                    if (this.$dayjs().isSame(item, 'year')) {
                        return this.$dayjs(item).format('MM/DD');
                    } else {
                        return this.$dayjs(item).format('MM/DD/YYYY');
                    }
                })
                .join('、');
        },
        // 是否显示不可用日期
        isShowUnsupportedDate() {
            const unsupportedDate = this.menuSetting?.unsupportedDate ?? [];
            return unsupportedDate.length > 0;
        },
        isOrderAheadEnable() {
            return this.merchantInfo?.orderAheadEnable;
        }
    },
    methods: {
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
        },
        open() {
            this.visible = true;
        },
        close() {
            this.visible = false;
            this.$emit('confirm');
        }
    }
};
</script>
<style scoped lang="scss">
:deep(.content--healerWrp) {
    border: none;
}
ul {
    padding: 0;
    margin: 0 0 8px;

    li {
        font-size: 14px;
        line-height: 29px;
        color: #333333;
        list-style-position: inside;
        &::marker {
            font-size: 11px;
            color: #6c6c6c;
        }
    }
}
.modal-container {
    padding: 0 20px 15px;
}
.title {
    margin-bottom: 8px;
    color: #333333;
    font-size: 16px;
    font-weight: 600;
}
.base {
    min-width: 99.5px;
    width: fit-content;
    padding: 0 20px;
    height: 41px;
    display: flex;
    align-items: center;
    justify-content: center;
    font: var(--normal-font);
    font-size: 15px;
    line-height: 21px;
    border-radius: 19px;
    white-space: nowrap;
}
.cancelBtn {
    color: #333333;
    border: 0.5px solid #cccccc;
    margin: 0;
    font-weight: bold;
}
</style>
