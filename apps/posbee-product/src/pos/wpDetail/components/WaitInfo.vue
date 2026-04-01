<template>
    <div class="info">
        <div class="info--headerWrp">
            <div class="info--headerWrp--title">
                <div class="info--headerWrp--title--seat">{{ info.ticketNum }}</div>
                <div :style="{ color: statusColor }">{{ statusText ? $t(statusText) : '' }}</div>
            </div>
            <div class="info--headerWrp--numWrp">
                <img class="image" src="../../../assets/images/wpDetail/time.png" alt="time icon" />
                <div class="info--headerWrp--numWrp-text">
                    {{$t('waitingForTable', {XX: info.waitNum}) }}
                </div>
            </div>
        </div>
        <Liner class="liner" />
        <div class="info--itemWrp">
            <span class="text">{{ $t('numberOfDiners') }}</span>
            <span class="num">{{ info.customerNum }}</span>
        </div>
        <div class="info--itemWrp" v-if="info.createTime">
            <span class="text">{{ $t('takeNumberTime') }}</span>
            <!-- <span class="num">12/08/2022 7:58 PM</span> -->
            <span class="num">{{ createTime }}</span>
        </div>
        <div class="info--itemWrp">
            <span class="text">{{ $t('contactInformation') }}</span>
            <span class="num">{{ info.customerName }} +1{{ phoneFormat(info.userMobile) }}</span>
        </div>
        <div class="info--itemWrp">
            <span class="text">{{ $t('remarks') }}</span>
            <span class="num">{{ info.remark }}</span>
        </div>
    </div>
</template>

<script>
import Liner from '@/components/Liner/Liner.vue';
import { intlDateTimeFormat } from '@/utils/time.js';
import { phoneFormat } from '@/utils/index.js';
export default {
    components: {
        Liner
    },
    props: {
        info: {
            type: Object,
            default: () => {}
        }
    },
    computed: {
        createTime() {
            return intlDateTimeFormat({ timestamp: this.info.createTime, format: 'MM/DD/YYYY hh:mm A' });
        },
        statusText() {
            const statusArr = ['', 'waitingInProgress', 'cancelled', 'manualPass', 'seated', 'partialArrival', 'allArrived', 'preparingToSeat', 'ended', 'deleted', 'autoPass'];
            return statusArr[this.info.waitStatus];
        },
        statusColor() {
            if (this.info.waitStatus == 2) {
                return '#FF7B2F';
            } else if (this.info.waitStatus == 1) {
                return '#61C893';
            } else {
                return '#333333';
            }
        }
    },
    filters: {
        fliterTime(value) {
            const date = this.$dayjs(value);
            const year = date.year();
            const mouth = (date.month() + 1 + '').padStart(2, '0');
            const sdate = (date.date() + '').padStart(2, '0');

            let hours = date.hour();
            const isOver = hours >= 12;
            const time = isOver ? `${(hours - 12 + '').padStart(2, '0')}:00PM` : `${hours + ''.padStart(2, '0')}:00AM`;
            return `${year}/${mouth}/${sdate} ${time}`;
        }
    },
    methods: {
        phoneFormat
    }
};
</script>

<style lang="scss" scoped>
.info {
    width: 100%;
    padding: 15px 10px;
    box-sizing: border-box;
    background-color: #ffffff;
    margin-top: 12px;
    border-radius: 15px;

    &--headerWrp {
        width: 100%;

        margin-bottom: 10px;

        &--title {
            display: flex;
            justify-content: space-between;
            font-size: 16px;
            &--seat {
                font-size: 18px;
                color: #000000;
                line-height: 22.4px;
                font-weight: 500;
            }
        }

        &--numWrp {
            margin-top: 5px;
            display: flex;
            align-items: center;
            .image {
                width: 16px;
                height: 16px;
                margin: 0;
            }
            &-number {
                font-weight: bold;
                font-size: 18px;
                line-height: 22px;
            }

            &-text {
                font-weight: 400;
                font-size: 12px;
                line-height: 17px;
                color: #000000;
                margin-left: 5px;
            }
        }
    }

    &--itemWrp {
        width: 100%;
        margin-top: 15px;
        display: flex;
        justify-content: space-between;

        .text {
            color: #666666;
            font-size: 16px;
            line-height: 20px;
            min-width: 40%;
            flex: 0.8;
        }

        .num {
            color: #000000;
            font-size: 16px;
            line-height: 20px;
            font-weight: 400;
            text-align: right;
            flex: 1.2;
            word-break: break-word;
        }
    }
}
</style>
