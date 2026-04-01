<template>
    <Modal :value="visible" @input="visible = $event" :title="$t('pointRules')" :showBtn="false">
        <template #content>
            <div class="scrollWrp">
                <div class="contentWrp">
                    <template v-if="IntegralRule.orderObtainEnable">
                        <div class="title">{{ $t('acquisitionRules') }}</div>
                        <div class="text">
                            {{ $t('orderEarnPointsFront') }}{{ IntegralRule.earnNum }}
                            {{ $t('orderEarnPointsLater') }}
                        </div>
                        <div class="remark">{{ $t('earnPointsExample') }}</div>
                    </template>
                    <template v-if="IntegralRule.redeemEnable">
                        <div class="title mt-64">{{ $t('usageRules') }}</div>
                        <div class="text">
                            {{ $t('pointsForOrderFront') }} {{ IntegralRule.redeemNum }} {{ $t('pointsForOrderLater') }}{{ $t('pointsToCashFront') }} {{ IntegralRule.redeemNum }}
                            {{ $t('pointsToCashLater') }}
                        </div>
                        <div class="remark">{{ $t('redeemPointsExample') }}</div>
                    </template>
                    <template v-if="showPastdue">
                        <div class="title mt-64">{{ $t('expirationRules') }}</div>
                        <div class="text">{{ $t('pointsResetInfoFront') }} {{ emptyTime }} {{ $t('pointsResetInfoLater') }}</div>
                    </template>
                    <template v-if="showClearing">
                        <div class="title mt-64">{{ $t('pointSettle') }}</div>
                        <div class="text" v-if="arriveTime">{{ $t('pointsSettlement') }}</div>
                        <div class="text" v-else>{{ $t('pointsSettlementFront') }} {{ IntegralRule.obtainTime }} {{ $t('pointsSettlementLater') }}</div>
                    </template>
                </div>
            </div>
            <div class="btnWrp">
                <button class="btn" type="button" @click="visible = false">{{ $t('gotIt') }}</button>
            </div>
        </template>
    </Modal>
</template>

<script>
export default {
    props: {
        IntegralRule: {
            type: Object,
            default: () => {
                return {};
            }
        }
    },
    computed: {
        //  1->永不过期 2->按定时时间过期
        showPastdue() {
            return this.IntegralRule.expireType === 2;
        },
        showClearing() {
            return this.IntegralRule.redeemEnable || this.IntegralRule.orderObtainEnable;
        },
        // 1->马上到账 2->过x小时到账
        arriveTime() {
            return this.IntegralRule.obtainType === 1;
        },
        emptyTime() {
            // return uni.$u.timeFormat(this.IntegralRule.expireTime, 'm月d日')
            return this.$dayjs(this.IntegralRule.expireTime).format('M月D日');
        }
    },
    data() {
        return {
            visible: false
        };
    },
    methods: {}
};
</script>

<style lang="scss" scoped>
.scrollWrp {
    width: 100%;
    height: 60vh;
    overflow-y: auto;

    .contentWrp {
        width: 100%;
        min-height: 100%;
        padding: 0 16px;
        box-sizing: border-box;
        margin-top: 15px;

        .title {
            font-weight: bold;
            font-size: 16px;
            line-height: 23px;
            color: #333333;
            margin-bottom: 10px;
        }

        .text {
            font-weight: 400;
            font-size: 13px;
            line-height: 18px;
            color: #666666;
            word-wrap: break-word;
        }

        .remark {
            font-weight: 400;
            font-size: 12.5px;
            line-height: 18px;
            color: #919191;
            margin-top: 9px;
        }
    }
}

.btnWrp {
    width: 100%;
    height: 80px;
    display: flex;
    justify-content: center;
    align-items: flex-end;
    padding-bottom: 16px;
    box-sizing: border-box;

    .btn {
        width: fit-content;
        height: 40px;
        padding: 0 20px;
        box-sizing: border-box;
        background-color: #7469f4;
        border-radius: 19px;
        color: #ffffff;
        font-size: 15px;
        line-height: 18px;
        border: none;
    }
}

.mt-64 {
    margin-top: 32px;
}
</style>
