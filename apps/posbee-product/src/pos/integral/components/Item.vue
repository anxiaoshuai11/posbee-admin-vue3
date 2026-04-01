<template>
    <div class="itemWrp">
        <div class="itemWrp--leftWrp">
            <div class="text">{{ $t(earnType) }}</div>
            <div class="subText">{{ $dayjs(itemData.createTime).format('MM/DD HH:mm') }}</div>
        </div>
        <div class="itemWrp--rightWrp">
            <div class="num" :class="[itemData.points > 0 ? 'add' : 'decrease']">{{ itemData.points | filterPoints }}</div>
            <div class="subText">{{ $t('remaining') }} {{ itemData.remainPoint }}</div>
        </div>
    </div>
</template>

<script>
export default {
    data() {
        this.statusArr = [
            '',
            'systemAdd',
            'systemReduce',
            'orderEarnPoints',
            'orderPointsRedeem',
            'pointsEarned',
            'pointsRefunded',
            'expired',
            'addedOffineOrder',
            'deductedOfficeOrder',
            'deductedDueRefund',
            'refundedDueUsageCancel',
            'pointsRedeem'
        ];
        return {};
    },
    props: {
        itemData: {
            type: Object,
            default: () => {}
        }
    },
    computed: {
        earnType() {
            return this.statusArr[this.itemData.earnType];
        }
    },
    filters: {
        filterPoints(value) {
            if (Math.sign(value) === 1) {
                return '+' + value;
            }
            return value;
        }
    }
};
</script>

<style lang="scss" scoped>
.itemWrp {
    width: 100%;
    height: inherit;
    display: flex;
    margin-top: 19px;

    &--leftWrp {
        width: 60%;
        height: inherit;

        .text {
            font-weight: 500;
            font-size: 16px;
            line-height: 22px;
        }
    }

    &--rightWrp {
        width: 40%;
        height: inherit;
        display: flex;
        flex-direction: column;
        align-items: flex-end;

        .num {
            font-weight: bold;
            font-size: 14px;
            line-height: 44rrpx;
        }

        .add {
            color: #7469f4;
        }

        .decrease {
            color: #fb7f13;
        }
    }

    .subText {
        color: #666666;
        font-weight: 400;
        font-size: 12px;
        line-height: 17px;
        margin-top: 5px;
    }
}
</style>
