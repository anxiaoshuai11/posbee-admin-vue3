<template>
    <div class="business">
        <div class="business--titleWrp">
            <img class="icon" src="../../../assets/images/common/time_black.png" alt="business icon" />
            <span class="title">{{ status }}</span>
        </div>
        <div class="business--contentWrp" v-for="(day, index) in timeList" :key="index">
            <div class="business--contentWrp-date" :class="{ active: getIsToday(day) }">{{ getWeekday(day) }}</div>
            <div class="business--contentWrp--time">
                <span class="text" v-for="(item, idx) in day" :key="idx" :class="{ active: item.isToday }">
                    <template v-if="item.startTime">{{ dateFormat(item.startTime) }}-{{ dateFormat(item.endTime) }}</template>
                    <template v-else>{{ $t('notOperating') }}</template>
                </span>
            </div>
        </div>
    </div>
</template>

<script>
import { intlDateTimeFormat } from '@/utils/time.js';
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
    methods: {
        getIsToday([value]) {
            return value.isToday;
        },
        getWeekday([value]) {
            return value.weekday;
        },
        dateFormat(timestamp) {
            return intlDateTimeFormat({ timestamp, format: 'hh:mm A' });
        }
    }
};
</script>

<style lang="scss" scoped>
.business {
    width: inherit;
    margin-top: 13px;
    margin-bottom: 15.5px;

    &--titleWrp {
        width: inherit;
        @include flex-start;

        .icon {
            width: 24px;
            height: 24px;
        }

        .title {
            margin-left: 8px;
            color: #333333;
            font-size: 14px;
            font-weight: bold;
            line-height: 20px;
        }
    }

    &--contentWrp {
        width: inherit;
        padding-left: 32px;
        box-sizing: border-box;
        margin-top: 18px;
        display: flex;
        justify-content: space-between;

        &-date {
            color: #999999;
            font-size: 14px;
            line-height: 20px;
            font-weight: 400;
        }

        &--time {
            display: flex;
            flex-direction: column;

            .text {
                font-size: 14px;
                line-height: 20px;
                font-weight: 400;
                color: #999999;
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
    color: #333333 !important;
}
</style>
