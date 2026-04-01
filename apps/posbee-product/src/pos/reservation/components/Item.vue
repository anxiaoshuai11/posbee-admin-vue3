<template>
    <div class="item" role="button" @click="$emit('click')">
        <div class="item--headerWrp">
            <div class="item--headerWrp--leftWrp">
                <div class="item--headerWrp--leftWrp-title">{{ itemData.merchantName }}</div>
                <div class="item--headerWrp--leftWrp-time" v-if="itemData.createTime">{{ detailedTime }}</div>
            </div>
            <div class="item--headerWrp-rightWrp waiting">{{ $t(statusText) }}</div>
        </div>
        <div class="item--contentWrp">
            <div class="item--contentWrp--numWrp">
                <div class="date">
                    <div>{{ reservationTime }}</div>
                </div>
                <div class="text">{{ $t('reservationTime') }}</div>
            </div>
            <div class="item--contentWrp--numWrp">
                <div class="number">{{ itemData.customerNum }}</div>
                <div class="text">{{ $t('numberOfDiners') }}</div>
            </div>
        </div>
        <div class="item--footerWrp" v-if="itemData.status === 1" @click.stop>
            <div class="item--footerWrp-textWrp">{{ itemData.username }}（+1 {{ itemData.mobile }}）</div>
            <u-button :hairline="false" class="item--footerWrp-btn" @click="$emit('cancelBtn')">{{ $t('cancelReservation') }}</u-button>
        </div>
    </div>
</template>

<script>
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
        reservationTime() {
            return this.$dayjs(this.itemData.reservationTime).format('ddd, MM/DD hh:mm A');
        },
        detailedTime() {
            return this.$dayjs(this.itemData.createTime).format('YYYY/MM/DD hh:mm A');
        },
        statusText() {
            const statusArr = ['', 'reserved', 'adminCancelled', 'customerCancelled', 'partialArrival', 'allArrived', 'seated', 'deleted', 'preparingToSeat'];
            return statusArr[this.itemData.status];
        }
    }
};
</script>

<style lang="scss" scoped>
.item {
    width: 100%;
    padding: 16px 16px 0 16px;
    box-sizing: border-box;
    background-color: #ffffff;
    border-radius: 8px;
    color: #333333;
    margin-top: 12px;

    &--headerWrp {
        width: inherit;
        display: flex;
        align-items: center;

        &--leftWrp {
            width: 70%;

            &-title {
                width: 100%;
                color: #333333;
                font-size: 13px;
                font-weight: bold;
                line-height: 18px;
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
        width: 100%;
        height: 124px;
        display: flex;

        // padding: 32px 0;
        &--numWrp {
            width: 50%;
            height: 100%;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: flex-end;
            padding-bottom: 32px;
            box-sizing: border-box;

            .date {
                width: 100px;
                font-weight: bold;
                font-size: 16px;
                line-height: 20px;
                @include inter;
                display: flex;
                flex-direction: column;
                align-items: center;
                text-align: center;
            }

            .text {
                font-weight: 400;
                font-size: 12px;
                line-height: 17px;
                color: #999999;
                margin-top: 8px;
            }

            .number {
                font-weight: bold;
                font-size: 24px;
                line-height: 29px;
                @include inter;
            }
        }
    }

    &--footerWrp {
        width: 100%;
        height: 58px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        border-top: 0.5px solid #e6e6e6;

        &-textWrp {
            font-weight: 400;
            font-size: 12px;
            line-height: 17px;
        }

        &-btn {
            width: fit-content;
            height: 26px;
            background-color: #ff3a3a;
            color: #ffffff;
            padding: 0 10px;
            display: flex;
            align-items: center;
            border: none;
            border-radius: 14px;
            font-weight: bold;
            font-size: 13px;
            line-height: 18px;
            margin: 0;
        }
    }
}
</style>
