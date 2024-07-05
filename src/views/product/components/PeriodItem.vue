<template>
    <div class="period">
        <feather-icon v-if="showDelete" class="period-delete-icon cursor-pointer" icon="MinusCircleIcon" size="20" fill="#BD3124" @click="$emit('deleteFun')" />
        <div class="period-weeks">
            <div v-for="(week, index) in weeks" :key="index">
                <div :class="foundObject(week) && 'period-active-week'" class="period-week cursor-pointer" @click="$emit('updateWeek', week)">
                    {{ week.label }}
                </div>
            </div>
        </div>
        <div class="period-time">
            <el-time-picker
                v-model="startTime"
                :placeholder="$t('from')"
                style="width: 160px"
                format="hh:mm A"
                :picker-options="{ selectableRange: this.startRange, format: 'hh:mm A' }"
                @change="updateTime"
            />
            <span>-</span>
            <el-time-picker
                v-model="endTime"
                :placeholder="$t('till')"
                style="width: 160px"
                format="hh:mm A"
                :picker-options="{ selectableRange: this.endRange, format: 'hh:mm A' }"
                @change="updateTime"
            />
        </div>
    </div>
</template>

<script>
export default {
    props: {
        index: Number,
        date: Array,
        startTime: null | String,
        endTime: null | String,
        showDelete: Boolean
    },
    data() {
        return {
            weeks: [
                {
                    label: this.$t('sun'),
                    dateOfWeek: 'Sun',
                    dayNum: 7
                },
                {
                    label: this.$t('mon'),
                    dateOfWeek: 'Mon',
                    dayNum: 1
                },
                {
                    label: this.$t('tue'),
                    dateOfWeek: 'Tue',
                    dayNum: 2
                },
                {
                    label: this.$t('wed'),
                    dateOfWeek: 'Wed',
                    dayNum: 3
                },
                {
                    label: this.$t('thu'),
                    dateOfWeek: 'Thu',
                    dayNum: 4
                },
                {
                    label: this.$t('fri'),
                    dateOfWeek: 'Fri',
                    dayNum: 5
                },
                {
                    label: this.$t('sat'),
                    dateOfWeek: 'Sat',
                    dayNum: 6
                }
            ],
            startRange: '00:00:00-23:59:59',
            endRange: '00:00:00-23:59:59'
        };
    },
    watch: {
        startTime(newVal) {
            // 在选择开始时间后，将结束时间范围限制为开始时间之后
            if (newVal) {
                const startTime = this.formatTime(newVal);
                this.endRange = `${startTime}-23:59:59`;
            } else {
                this.endRange = '00:00:00-23:59:59';
            }
        },
        endTime(newVal) {
            // 在选择开始时间后，将结束时间范围限制为开始时间之后
            if (newVal) {
                const endTime = this.formatTime(newVal);
                this.startRange = `00:00:00-${endTime}`;
            } else {
                this.startRange = '00:00:00-23:59:59';
            }
        }
    },
    methods: {
        updateTime() {
            let startTime = this.setMinute(this.startTime);
            let endTime = this.setMinute(this.endTime);
            this.$emit('updateTime', [startTime, endTime], this.index);
        },
        foundObject(week) {
            return this.date.some((obj) => obj.dateOfWeek === week.dateOfWeek && obj.status);
        },
        //格式化时间 HH:mm:ss
        formatTime(GMTTime) {
            const date = new Date(GMTTime);
            const hours = date.getHours().toString().padStart(2, '0');
            const minutes = date.getMinutes().toString().padStart(2, '0');
            const seconds = date.getSeconds().toString().padStart(2, '0');
            return `${hours}:${minutes}:${seconds}`;
        },
        //把时间戳截至分钟
        setMinute(dateTimeString) {
            let dateObj = new Date(dateTimeString);

            // 将 Date 对象的秒数和毫秒数设置为零
            dateObj.setSeconds(0);
            dateObj.setMilliseconds(0);

            // 获取截至到分钟的时间戳
            const timestamp = dateObj.getTime();
            return timestamp;
        }
    }
};
</script>

<style lang="scss">
.period {
    width: fit-content;
    height: 124px;
    background-color: #efefef;
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 16px;
    position: relative;
    z-index: 999;

    &-delete-icon {
        position: absolute;
        z-index: 1000;
        right: -10px;
        top: -10px;

        circle {
            stroke: none;
        }

        line {
            stroke: #ffffff;
        }
    }

    &-weeks {
        width: 100%;
        display: flex;
        gap: 12px;
    }

    &-week {
        width: 75px;
        height: 36px;
        line-height: 36px;
        text-align: center;
        background-color: #ffffff;
        border-radius: 4px;
    }

    &-active-week {
        background-color: #6b5aff;
        color: #ffffff;
    }

    &-time {
        display: flex;
        align-items: center;
        gap: 8px;
    }
}
</style>
