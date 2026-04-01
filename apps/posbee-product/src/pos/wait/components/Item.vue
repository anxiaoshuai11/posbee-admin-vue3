<template>
    <div class="item" role="button" @click="click">
        <div class="item--headerWrp">
            <img class="icon" src="../../../assets/images/common/wait_icon.png" alt="icon cunpon" />
            <div class="item--headerWrp--leftWrp">
                <div class="item--headerWrp--leftWrp-title">{{ itemData.merchantName }}</div>
                <div class="item--headerWrp--leftWrp-time">{{ createTime }}</div>
            </div>
            <div class="item--headerWrp-rightWrp" :style="{ color: statusColor }">{{ $t(statusText) }}</div>
        </div>
        <div class="item--contentWrp">
            <div class="item--contentWrp--numWrp">
                <div class="number">{{ itemData.ticketNum }}</div>
                <div class="text">{{ $t('waitingNumber') }}</div>
            </div>
            <div class="item--contentWrp--numWrp">
                <div class="number">{{ itemData.customerNum }}</div>
                <div class="text">{{ $t('numberOfDiners') }}</div>
            </div>
        </div>
        <div class="item--footerWrp" v-if="itemData.status === 1" @click.stop>
            <div class="item--footerWrp--textWrp">
                <span class="text">{{ $t('stillWaitingFor') }}</span>
                <span class="text">{{ itemData.waitNum }}</span>
            </div>
            <u-button class="item--footerWrp-btn" role="button" @click="cancelBtn">{{ $t('cancelWaiting') }}</u-button>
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
        itemData: {
            type: Object,
            default: () => {}
        }
    },
    computed: {
        createTime() {
            return intlDateTimeFormat({ timestamp: this.itemData.createTime, format: 'YYYY/MM/DD hh:mm A' });
        },
        statusText() {
            const statusArr = ['', 'waitingInProgress', 'cancelled', 'manualPass', 'seated', 'partialArrival', 'allArrived', 'preparingToSeat', 'ended', 'deleted', 'autoPass'];
            return statusArr[this.itemData.status];
        },
        statusColor() {
            if (this.itemData.status == 2) {
                return '#FF7B2F';
            } else if (this.itemData.status == 1) {
                return '#61C893';
            } else {
                return '#333333';
            }
        }
    },
    methods: {
        click() {
            // console.log('click');
            this.$emit('click');
        },
        cancelBtn() {
            // console.log('cancelBtn');
            this.$emit('cancelBtn');
        }
    }
};
</script>

<style lang="scss" scoped>
.item {
    width: 100%;
    padding: 16px 16px 16px 16px;
    box-sizing: border-box;
    background-color: #ffffff;
    border-radius: 15px;
    color: #333333;
    margin-top: 12px;

    &--headerWrp {
        width: inherit;
        display: flex;
        align-items: center;
        .icon {
            width: 40px;
            height: 40px;
            margin-right: 9px;
        }
        &--leftWrp {
            width: 70%;
            &-title {
                width: 100%;
                color: #000000;
                font-size: 16px;
                font-weight: 500;
                line-height: 22px;
            }

            &-time {
                font-weight: 400;
                font-size: 12px;
                line-height: 17px;
                color: #666666;
            }
        }

        &-rightWrp {
            width: 30%;
            font-weight: bold;
            font-size: 15px;
            line-height: 21px;
            color: #999999;
            display: flex;
            justify-content: flex-end;
        }

        .waiting {
            color: #ff8933;
        }
    }

    &--contentWrp {
        height: 61.5px;
        display: flex;
        background-color: #f5f5f8;
        border-radius: 5px;
        margin: 12px 0;
        &--numWrp {
            width: 50%;
            height: inherit;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;

            .number {
                font-weight: 500;
                font-size: 14px;
                line-height: 20px;
                color: #000000;
                @include inter;
            }

            .text {
                font-weight: 400;
                font-size: 12px;
                line-height: 17px;
                color: #666666;
                margin-top: 5px;
            }
        }
    }

    &--footerWrp {
        width: 100%;
        height: 36px;
        display: flex;
        justify-content: space-between;
        align-items: center;

        &--textWrp {
            .text {
                font-weight: 400;
                font-size: 12px;
                line-height: 17px;
                color: #000000;
            }

            .danger {
                color: #ff3a3a;
                @include inter;
                font-weight: bold;
            }
        }

        &-btn {
            width: fit-content;

            background-color: #7469f4;
            color: #ffffff;
            padding: 9.5px 15px;
            display: flex;
            align-items: center;
            border: none;
            border-radius: 20px;
            font-weight: 500;
            font-size: 12px;
            line-height: 17px;
            margin: 0;
        }
    }
}
</style>
