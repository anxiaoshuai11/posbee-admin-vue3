<template>
    <div>
        <NavBar title="Your Coupons" style="border-bottom: 1px solid #e5e5e5"></NavBar>
        <div class="scroll-content">
            <div class="couponWrp">
                <div class="coupon-item" v-for="(item, index) in computedList" :key="item.couponId">
                    <div class="bodyWrp" :class="{ 'bodyWrp-unavailable': unavailable(item) }">
                        <div class="bodyWrp--header">
                            <div class="discount">{{ discountTypeText(item) }} OFF</div>
                            <div class="memberOnly" v-if="item.userType === 2">{{ $t('newMemberExclusive') }}</div>
                        </div>
                        <div class="bodyWrp--bottom">
                            <span>{{ item.code }} | {{ minMountText(item) }}.</span>
                            <span v-if="item.endTime" style="margin-right: 5px">{{ $t('validUntil') }}</span>
                            <span v-if="item.endTime">{{ timeFormat(item.endTime) }}</span>
                        </div>
                    </div>
                    <div class="unavailable" v-show="unavailable(item)">
                        {{ item.availableType == 2 ? $t('newMemberExclusive') : item.purchaseType == 2 ? langReplace($t('useCouponCondition'), yuanPrice(item.minAmount)) : $t('DiscountableTip') }}
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>
<script>
import { get_available_coupon_list } from '@/api/modules/coupon.js';
import { intlDateTimeFormat } from '@/utils/time.js';
import { useLanguageStore } from '@/store/language';
import { useMainStore } from '@/store';

export default {
    props: {
        title: {
            type: String,
            default: ''
        },
        money: {
            type: Object,
            default: () => ({})
        }
    },
    data() {
        return {
            couponCode: '',
            newPrice: null,
            couponList: [],
            userId: ''
        };
    },
    mounted() {
        this.userId = this.$route.query?.userId;
        this.getAvailableCouponList();
    },
    computed: {
        lang() {
            return useLanguageStore().lang;
        },
        merchantInfo() {
            return useMainStore().merchantInfo;
        },
        computedList() {
            return this.couponList
                .map((item) => ({
                    ...item,
                    diff: this.money.mealAndModifierAmount - item.minAmount
                }))
                .sort((a, b) => a.availableType - b.availableType);
        },
        discountTypeText() {
            return (item) => (item.discountType === 1 ? `$${this.yuanPrice(item.discountAmount)}` : `${this.pointsPrice(item.discountPercent)}%`);
        },
        minMountText() {
            return (item) => (item.purchaseType === 1 ? this.$t('noMinConsumption') : this.$t('minOrderPrice', { xxx: this.yuanPrice(item.minAmount) }));
        },
        formatDate() {
            return (item) => (this.lang == 'en' ? $dayjs(item.endTime).format('DD MMM,YYYY') : $dayjs(item.endTime).format('YYYY年MM月DD日'));
        },
        merchantDetail() {
            return this.merchantInfo.merchantDetail;
        }
    },
    methods: {
        getAvailableCouponList() {
            let params = {
                amount: 999999,
                merchantId: this.merchantDetail.merchantId,
                userId: this.userId
            };
            get_available_coupon_list(params).then((res) => {
                if (res.code == '200') {
                    this.couponList = res.data?.filter((item) => item.spentStock < item.repertoryNum);
                } else {
                    this.$toast(res.msg);
                }
            });
        },
        unavailable(item) {
            return item.availableType;
        },
        timeFormat(timestamp) {
            if (this.lang === 'zh-hans') {
                return intlDateTimeFormat({ timestamp, format: 'YYYY年MM月DD日' });
            } else {
                return intlDateTimeFormat({ timestamp, format: 'DD MMM,YYYY' });
            }
        }
    }
};
</script>

<style scoped lang="scss">
.scroll-content {
    width: 100%;
    height: calc(100vh - 66px);
    overflow-y: auto;
}
.couponWrp {
    width: 100%;
    height: calc(100vh - 64px);
    padding: 10px 10px 0 10px;
    box-sizing: border-box;
    .coupon-item {
        margin-bottom: 15px;
        .bodyWrp {
            background-color: #ffe9b7;
            border-radius: 10px;
            font-family: PingFang SC;
            padding: 11px 0 7px 15px;
            box-sizing: border-box;
            color: #333;
            &.bodyWrp-unavailable {
                background-color: #ffffff;
                border-bottom-left-radius: 0;
                border-bottom-right-radius: 0;
            }
            &--header {
                display: flex;
                align-items: center;
                height: 28px;
                .discount {
                    font-weight: 600;
                    font-size: 20px;
                    color: #333333;
                    line-height: 28px;
                }
                .memberOnly {
                    margin-left: 4px;
                    font-size: 16px;
                    height: 16px;
                    width: 83px;
                    background-image: url('@/assets/images/common/Rectangle.png');
                    background-size: cover;
                    background-repeat: no-repeat;
                    background-position: center;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: #c38c46;
                }
            }
            &--bottom {
                font-size: 10px;
                color: #666666;
                min-height: 22px;
            }
            &-right {
                padding-right: 12px;
                flex-shrink: 0;
                display: flex;
                align-items: center;

                .btn {
                    padding: 6px 17px;
                    width: fit-content;
                    color: #ffedc5;
                    font-size: 12px;
                    background-color: #a96d20;
                    border-radius: 25px;
                }
            }
        }
        .unavailable {
            padding: 6px 12px;
            font-size: 10px;
            color: #f55a56;
            background-color: #ffe1df;
            border-bottom-left-radius: 10px;
            border-bottom-right-radius: 10px;
            box-sizing: border-box;
        }
    }
}
</style>
