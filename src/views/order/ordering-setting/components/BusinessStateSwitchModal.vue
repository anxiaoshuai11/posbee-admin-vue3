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
            return Date.intlDateTimeFormat({ timestamp: this.halfHourBusinessTime.valueOf(), format: 'hh:mm A' });
        }
    },
    methods: {
        open() {
            this.visible = true;
            // 获取当前时间加半个小时后的时间
            this.halfHourBusinessTime = Date.zoneDate().add(30, 'minute');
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
                2: this.halfHourBusinessTime.valueOf(),
                // 暂停营业一天
                3: this.tomorrowBusinessTime.valueOf()
            };
            const data = {
                pauseBusinessType: type,
                recoverBusinessTime: recoverBusinessTime[type]
            };
            this.$emit('confirm', data);
        },
        // 获取明天的营业时间
        getTomorrowBusinessTime() {
            if (this.businessTimeType === 'day') {
                // 获取明天的日期
                return this.getNextBusinessTime(this.businessTime);
            } else {
                // console.log("=businessTime===", this.businessTime)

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
            }
            // 如果count大于0代表需要增加周的时间
            // if (count > 0) {
            //     nextBusinessTime = nextBusinessTime.add(count, 'week');
            // }
            return nextBusinessTime.set('minute', minute).set('hour', hour);
        },
        // 获取下一个每周营业时间
        getNextWeekBusinessTime(businessTime, getBusinessTime, week = 1, maxWeeks = 7) {
            // 当前星期数，不能超过7
            let currentWeek = Date.zoneDate().isoWeekday() + week;
            // 记录超过多少周了
            let count = 0;
            // 如果当前星期数大于7，重置为1
            if (currentWeek > maxWeeks) {
                currentWeek -= maxWeeks;
                // 重置为1，避免循环之后week超过最大上线
                week = 1;
                // 周数加1
                // count++;
            }
            // 获取指定星期的营业时间列表
            const weekList = businessTime[currentWeek];
            // 如果当前星期数营业，返回对应时间日期
            if (weekList.some((item) => item.status)) {
                return getBusinessTime(weekList, count);
            } else {
                // 当前星期没有营业则递归调用获取下个星期的营业时间
                return this.getNextWeekBusinessTime(businessTime, getBusinessTime, week + 1, maxWeeks);
            }
        },
        // 获取半个小时后的营业时间
        getHalfHourBusinessTime(businessTime, currentIndex = 0, nextIndex = 1) {
            // 获取当前时间加半小时
            const currentTime = Date.zoneDate().add(30, 'minute');
            const currentItem = businessTime[currentIndex];
            const nextItem = businessTime[nextIndex];

            // 如果当前时间段不存在，获取下一个营业时间
            if (!currentItem) {
                return this.getNextBusinessTime(businessTime);
            }

            // 获取当前时间段的开始时间和结束时间
            const startTime = this.handleTimeStamp(currentItem.startTime);
            const endTime = this.handleTimeStamp(currentItem.endTime);

            // 当前时间在当前时间段内
            if (currentTime.isBetween(startTime, endTime) || currentTime.isSame(endTime)) {
                return currentTime.format('hh:mm A');
            }

            // 当前时间在下一个营业时间之前
            if (nextItem && currentTime.isBefore(this.handleTimeStamp(nextItem.startTime))) {
                return this.handleTimeStamp(nextItem.startTime).format('hh:mm A');
            }

            // 递归调用，继续在剩余的数组中查找半小时后的营业时间
            return this.getHalfHourBusinessTime(businessTime, currentIndex + 1, nextIndex + 1);
        },
        // 处理时间戳为今天
        handleTimeStamp(timestamp) {
            const currentDate = dayjs.unix(timestamp / 1000);
            return dayjs().set('minute', currentDate.minute()).set('hour', currentDate.hour());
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
