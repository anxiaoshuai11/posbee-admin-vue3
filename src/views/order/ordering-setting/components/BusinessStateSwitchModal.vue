<template>
    <Modal v-model="visible" :title="title" @cancel="visible = false">
        <div class="container d-flex flex-column align-items-center py-32">
            <!-- 暂停营业 -->
            <div class="item" @click="confirm(1)">
                <span class="title">{{ $t('stopBusines') }}</span>
                <span>{{ $t('recoverbusiness.tipText') }}</span>
            </div>
            <!-- 暂停营业半个小时 -->
            <div class="item" @click="confirm(2)">
                <span class="title">{{ $t('stopbusines.halfHour') }}</span>
                <span>{{ halfHourBusinessTimeText }} {{ $t('recoverBusiness') }}</span>
            </div>
            <!-- 暂停营业一天 -->
            <div class="item" @click="confirm(3)">
                <span class="title">{{ $t('stopbusines.nextDay') }}</span>
                <span>{{ tomorrowBusinessTimeText }} {{ $t('recoverBusiness') }}</span>
            </div>
        </div>
        <template #footer>
            <div></div>
        </template>
    </Modal>
</template>
<script>
import dayjs from '@/utils/dayjs';
import { setOtherTimeToToday, isToday, setOtherWeekToThisWeek } from '@/utils/time.js';
export default {
    name: 'BusinessStateSwitchModal',
    props: {
        title: {
            type: String,
            default: ''
        },
        // 营业时间, 每天是数组 每周是对象
        businessTime: {
            type: [Array, Object],
            default: () => []
        },
        // 营业时间类型，day-日营业 week-周营业
        businessTimeType: {
            type: String,
            default: 'day'
        }
    },
    data() {
        return {
            visible: false,
            // 半个小时后的营业时间
            halfHourBusinessTime: Date.zoneDate(),
            // 明天的营业时间
            tomorrowBusinessTime: Date.zoneDate()
        };
    },
    computed: {
        // 格式化明天的营业时间
        tomorrowBusinessTimeText() {
            return Date.intlDateTimeFormat({ timestamp: this.tomorrowBusinessTime.valueOf(), format: 'MM/DD hh:mm A' });
        },
        // 格式化半个小时后的营业时间
        halfHourBusinessTimeText() {
            return Date.intlDateTimeFormat({ timestamp: this.halfHourBusinessTime.valueOf(), format: isToday(this.halfHourBusinessTime.valueOf()) ? 'hh:mm A' : 'MM/DD hh:mm A' });
        }
    },
    methods: {
        open() {
            this.visible = true;
            // 获取当前时间加半个小时后的时间
            this.halfHourBusinessTime = this.getHalfBusinessTime(this.businessTime);
            // 获取明天的营业时间
            this.tomorrowBusinessTime = this.getTomorrowBusinessTime();
        },
        confirm(type) {
            this.visible = false;
            // 恢复营业时间
            const recoverBusinessTime = {
                // 暂停营业
                1: null,
                // 暂停营业半个小时
                2: dayjs(this.halfHourBusinessTime).second(0).valueOf(),
                // 暂停营业一天
                3: this.tomorrowBusinessTime.second(0).valueOf()
            };
            const data = {
                pauseBusinessType: type,
                recoverBusinessTime: recoverBusinessTime[type]
            };
            this.$emit('confirm', data);
        },
        //获取半小时的营业数据
        getHalfBusinessTime() {
            if (this.businessTimeType === 'day') {
                // 获取明天的日期
                return this.getDayHalfHourBusinessTime(this.businessTime);
            } else {
                return this.getWeekHalfHourBusinessTime(this.businessTime);
            }
        },
        // 获取明天的营业时间
        getTomorrowBusinessTime() {
            if (this.businessTimeType === 'day') {
                // 获取明天的日期
                return this.getNextBusinessTime(this.businessTime);
            } else {
                // 获取星期的日期
                return this.getNextWeekBusinessTime(this.businessTime, (list, count) => {
                    return this.getNextBusinessTime(list, count);
                });
            }
        },
        // 获取下一个营业
        getNextBusinessTime(businessTime, count) {
            const [first = {}] = businessTime;
            const dates = Date.intlDateTimeFormat({ timestamp: first.startTime, format: 'HH:mm' });
            const [hourStr, minuteStr] = dates.split(':');
            // 获取营业时间的分钟和小时
            const minute = Number(minuteStr);
            const hour = Number(hourStr);
            // 获取明天的营业时间, + 24 小时
            let nextBusinessTime = Date.zoneDate().add(24, 'hour');
            // console.log("nextBusinessTime=====", nextBusinessTime.format('YYYY-MM-DD hh:mm:ss A'))
            // 如果传入的是星期数组，设置时间为目标星期
            if (first.dayNum) {
                nextBusinessTime = nextBusinessTime.isoWeekday(first.dayNum);
                if (first.dayNum <= Date.zoneDate().isoWeekday() && Date.zoneDate().isoWeekday() != 7) {
                    nextBusinessTime = nextBusinessTime.add(1, 'week');
                }
            }
            // 如果count大于0代表需要增加周的时间
            // if (count > 0) {
            //     nextBusinessTime = nextBusinessTime.add(count, 'week');
            // }

            return nextBusinessTime.set('minute', minute).set('hour', hour);
        },
        // 获取下一个每周营业时间
        getNextWeekBusinessTime(businessTime, getBusinessTime, week = 1, maxWeeks = 8) {
            const businessTimeCopy = this.deepClone(businessTime);
            // 当前星期数，不能超过7
            let currentWeek = (Date.zoneDate().isoWeekday() + week) % 7 == 0 ? 7 : (Date.zoneDate().isoWeekday() + week) % 7;

            if (week > maxWeeks) {
                return Date.zoneDate();
            }
            // 获取指定星期的营业时间列表
            const weekList = businessTimeCopy[currentWeek];
            // 如果当前星期数营业，返回对应时间日期
            if (weekList.some((item) => item.status)) {
                return getBusinessTime(weekList);
            } else {
                // 当前星期没有营业则递归调用获取下个星期的营业时间
                return this.getNextWeekBusinessTime(businessTimeCopy, getBusinessTime, week + 1, maxWeeks);
            }
        },
        // 获取按天半个小时后的营业时间
        getDayHalfHourBusinessTime(businessTime, currentIndex = 0, nextIndex = 1, isWeeks) {
            // 获取当前时间加半小时
            const businessTimeCopy = this.deepClone(businessTime);
            let pushObj = {
                status: false
            };
            !isWeeks &&
                businessTimeCopy.map((item) => {
                    const startTime = setOtherTimeToToday(item.startTime);
                    const endTime = setOtherTimeToToday(item.endTime);
                    pushObj = {
                        status: !endTime.isSame(Date.zoneDate(), 'day'),
                        startTime,
                        endTime
                    };
                    this.$set(item, 'startTime', startTime.valueOf());
                    this.$set(item, 'endTime', pushObj.status ? endTime.hour(23).minute(59).second(59).valueOf() : endTime.valueOf());
                });
            if (pushObj.status) {
                //如果跨天 将跨天部分添加
                businessTimeCopy.unshift({
                    startTime: pushObj.startTime.startOf('day').valueOf(),
                    endTime: pushObj.endTime.add(-1, 'day').valueOf(),
                    status: 1
                });
            }
            const currentState = !Date.zoneDate().add(30, 'minute').isSame(Date.zoneDate(), 'day') && !isWeeks ? 1 : 0;
            const currentTime = currentState == 1 ? Date.zoneDate().add(30, 'minute').add(-1, 'day') : Date.zoneDate().add(30, 'minute');
            const currentItem = businessTimeCopy[currentIndex];
            const nextItem = businessTimeCopy[nextIndex];
            // 如果当前时间段不存在，获取下一个营业时间
            if (!currentItem) {
                return isWeeks ? null : this.getNextBusinessTime(businessTimeCopy);
            }

            // 获取当前时间段的开始时间和结束时间
            const startTime = currentItem.startTime;
            const endTime = currentItem.endTime;
            // 当前时间在当前时间段内
            if (currentTime.isBetween(startTime, endTime)) {
                return Date.zoneDate({ timestamp: currentTime }).add(currentState, 'day').valueOf();
                //在时间段前
            } else if (currentTime.isBefore(startTime)) {
                return Date.zoneDate({ timestamp: startTime }).add(currentState, 'day').valueOf();
            }

            // 当前时间在下一个营业时间之前
            if (nextItem && currentTime.isBefore(nextItem.startTime)) {
                return nextItem.startTime;
            }

            // 递归调用，继续在剩余的数组中查找半小时后的营业时间
            return this.getDayHalfHourBusinessTime(businessTimeCopy, currentIndex + 1, nextIndex + 1, isWeeks);
        },
        //获取按周半个小时后的营业时间
        getWeekHalfHourBusinessTime(businessTime, currentIndex = 0) {
            const businessTimeCopy = this.deepClone(businessTime);
            let weekList;
            if (currentIndex > 7) {
                const target = setOtherWeekToThisWeek(businessTimeCopy, -1);
                Object.keys(target).forEach((index) => {
                    target[index].map((item) => {
                        this.$set(item, 'startTime', Date.zoneDate({ timestamp: item.startTime }).add(1, 'week').valueOf());
                        this.$set(item, 'endTime', Date.zoneDate({ timestamp: item.endTime }).add(1, 'week').valueOf());
                    });
                });
                weekList = target;
            } else {
                weekList = setOtherWeekToThisWeek(businessTimeCopy, -1);
            }

            const weekNum = Date.zoneDate().isoWeekday();
            const currentItem = weekList[String((weekNum + currentIndex) % 7 == 0 ? 7 : (weekNum + currentIndex) % 7)];
            if (!currentItem || currentIndex > 14) {
                return Date.zoneDate();
            }
            const lastItem = weekList[String((weekNum + currentIndex - 1) % 7 == 0 ? 7 : (weekNum + currentIndex - 1) % 7)][0];
            let nextDayObj = null;
            //查看昨天的时间，如果有跨天 添加到今天
            if (lastItem?.status && !Date.zoneDate({ timestamp: lastItem.startTime }).isSame(Date.zoneDate({ timestamp: lastItem.endTime }), 'day')) {
                nextDayObj = {
                    dayNum: currentItem[0].dayNum,
                    startTime: Date.zoneDate({
                        timestamp: currentItem[0].startTime
                    })
                        .startOf('day')
                        .valueOf(),
                    endTime: lastItem.endTime,
                    status: currentItem[0].status
                };
            }
            if (nextDayObj) {
                currentItem.unshift(nextDayObj);
            }

            const halfTime = currentItem[0].status ? this.getDayHalfHourBusinessTime(currentItem, 0, 1, true) : null;
            return halfTime ? halfTime : this.getWeekHalfHourBusinessTime(businessTimeCopy, currentIndex + 1);
        }
    }
};
</script>
<style scoped lang="scss">
.item {
    margin-bottom: 12px;
    padding: 12px;
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 420px;
    text-align: center;
    border: 1px solid #d9d9d9;
    border-radius: 5px;

    font-size: 14px;
    font-style: normal;
    font-weight: 400;
    font-family: PingFang SC;
    color: #999;

    cursor: pointer;

    &:hover {
        box-shadow: 0 0 10px rgba(0, 0, 0, 0.1); /* 鼠标移动到时添加阴影效果 */
        border-color: #7b42f7;
    }
}

.title {
    margin-bottom: 4px;
    color: #333;
    font-size: 16px;
}
</style>
