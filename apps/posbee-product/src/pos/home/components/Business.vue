<template>
    <div class="business">
        <div class="business--contentWrp" v-for="(day, index) in timeDate" :key="index" :class="{ active: getIsToday(day) }">
            <div class="business--contentWrp-date">{{ getWeekday(day) }}</div>
            <div class="business--contentWrp--time">
                <span class="text" v-for="(item, idx) in day" :key="idx">
                    <template v-if="item.startTime">{{ timestampFormat(item.startTime) }} - {{ timestampFormat(item.endTime) }}</template>
                    <template v-else>{{ $t('notOperating') }}</template>
                </span>
            </div>
        </div>
    </div>
</template>

<script>
import { intlDateTimeFormat, zoneDate } from '@/utils/time.js';
export default {
    data() {
        return {};
    },
    props: {
        merchantInfo: {
            type: Object,
            default: () => {}
        },
        timeList: {
            type: Array,
            default: () => []
        },
        status: {
            type: String,
            default: ''
        }
    },
    computed: {
        timeDate() {
            return this.timeList.sort((a, b) => {
                return a[0].dayNum - b[0].dayNum;
            });
        }
    },
    methods: {
        getIsToday([value]) {
            return value.dayNum == zoneDate().isoWeekday();
        },
        getWeekday(item) {
            const dayName = {
                1: this.$t('monday'),
                2: this.$t('tuesday'),
                3: this.$t('wednesday'),
                4: this.$t('thursday'),
                5: this.$t('friday'),
                6: this.$t('saturday'),
                7: this.$t('sunday')
            };
            if (item && item.length) {
                return item[0].dayNum, dayName[item[0].dayNum];
            }
            return;
        },
        timestampFormat(timestamp) {
            return intlDateTimeFormat({ timestamp, format: 'hh:mm A' });
        },
        isNextDay(item) {
            return (
                intlDateTimeFormat({ timestamp: item.endTime, format: 'YYYY-MM-DD' }) == '2024-06-07' ||
                (zoneDate({ timestamp: item.startTime }).isoWeekday() == item.dayNum && zoneDate({ timestamp: item.endTime }).isoWeekday() != item.dayNum)
            );
        }
    }
};
</script>

<style lang="scss" scoped>
.business {
    margin: 15px 0;
    padding: 0 15px;
    max-height: 50vh;
    overflow: auto;
    &--titleWrp {
        width: inherit;
        @include flex-start;

        .icon {
            width: 24px;
            height: 24px;
        }

        .title {
            color: #333333;
            font-size: 14px;
            font-weight: bold;
            line-height: 20px;
        }
    }

    &--contentWrp {
        width: inherit;
        box-sizing: border-box;
        padding: 10px;
        display: flex;
        justify-content: space-between;

        &-date {
            color: #333333;
            font-size: 14px;
            line-height: 20px;
            font-weight: 400;
        }

        &--time {
            display: flex;
            flex-direction: column;
            text-align: right;
            .text {
                font-size: 14px;
                line-height: 20px;
                font-weight: 400;
                color: #333333;
            }

            .text ~ .text {
                margin-top: 8px;
            }
        }
    }
}

.today {
    color: #333333;
}

.active {
    background-color: #f2f3f5;
    color: #333333 !important;
    border-radius: 5px;
}
</style>
