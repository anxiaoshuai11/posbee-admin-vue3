<template>
    <Modal :value="visible" :title="title" :showBtn="false" :mode="false" @close="$emit('cancel')">
        <template #content>
            <div class="box">
                <div class="container" v-show="showCouponList">
                    <div class="tips">
                        {{ $t('selectOneCoupon') }}
                    </div>
                    <div class="coupon-list-scroll" role="region" :aria-label="$t('selectOneCoupon')">
                        <div class="couponWrp">
                            <div class="coupon-item" v-for="(item, index) in computedList" :key="item.couponId">
                                <div class="bodyWrp" :class="{ 'bodyWrp-unavailable': unavailable(item) }">
                                    <div class="bodyWrp-left">
                                        <div class="bodyWrp-left--header">
                                            <div class="discount">{{ discountTypeText(item) }} {{ $t('off') }}</div>
                                            <div class="memberOnly" v-if="item.userType === 2">{{ $t('newMemberExclusive') }}</div>
                                        </div>
                                        <div class="bodyWrp-left--bottom">
                                            <span>{{ item.code }} | {{ minMountText(item) }}.</span>
                                            <span v-if="item.endTime" style="margin-right: 5px">{{ $t('validUntil') }}</span>
                                            <span v-if="item.endTime">{{ timeFormat(item.endTime) }}</span>
                                        </div>
                                    </div>
                                    <div class="bodyWrp-right">
                                        <div class="btn" v-show="!unavailable(item)" @click="clickItemApply(item.code)">{{ $t('apply') }}</div>
                                    </div>
                                </div>
                                <div class="unavailable" v-show="unavailable(item)">
                                    {{
                                        item.availableType == 2
                                            ? $t('newMemberExclusive')
                                            : item.purchaseType == 2
                                            ? $t('useCouponCondition', { 0: yuanPrice(item.minAmount) })
                                            : $t('DiscountableTip')
                                    }}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="footer">
                    <u--input type="text" v-model="couponCode" :placeholder="$t('enterCouponPlease')">
                        <template slot="suffix">
                            <u-button class="btn" @click="checkoutFun(couponCode)" color="#7469F4">
                                {{ $t('apply') }}
                            </u-button>
                        </template>
                    </u--input>
                </div>
            </div>
        </template>
    </Modal>
</template>

<script>
import { coupon_valid } from '@/api/modules/coupon.js';
import { showLoadingToast, closeToast } from 'vant';
import { intlDateTimeFormat } from '@/utils/time.js';
import dayjs from 'dayjs';
import { useMainStore } from '@/store'
import { useLanguageStore } from '@/store/language'
import { useCouponStore } from '@/store/coupon'

const memberIconImages = import.meta.glob('@/assets/images/common/icon_new_member_*.png', { eager: true, import: 'default' })
export default {
    name: 'CunponModal',
    props: {
        title: {
            type: String,
            default: ''
        },
        couponList: {
            type: Array,
            default: () => []
        },
        money: {
            type: Object,
            default: () => {
                return {};
            }
        }
    },
    data() {
        return {
            visible: false,
            couponCode: '',
            newPrice: null,
            list: []
        };
    },
    computed: {
        lang() { return useLanguageStore().lang },
        merchantInfo() { return useMainStore().merchantInfo },
        computedList() {
            return this.couponList
                .map((item) => ({
                    ...item,
                    diff: this.money.mealAndModifierAmount - item.minAmount
                }))
                .sort((a, b) => a.availableType - b.availableType);
        },
        discountTypeText() {
            return (item) => (item.discountType === 1 ? `${this.yuanPrice(item.discountAmount)}` : `${this.pointsPrice(item.discountPercent)}%`);
        },
        minMountText() {
            return (item) => (item.purchaseType === 1 ? this.$t('noMinConsumption') : this.$t('minOrderPrice', { xxx: this.yuanPrice(item.minAmount) }));
        },
        backgroundStyle() {
            const imagePath = memberIconImages[`/src/assets/images/common/icon_new_member_${this.lang}.png`] || '';
            return { backgroundImage: `url(${imagePath})` };
        },
        formatDate() {
            return (item) => (this.lang == 'en' ? dayjs(item.endTime).format('DD MMM,YYYY') : dayjs(item.endTime).format('YYYY年MM月DD日'));
        },
        showCouponList() {
            return this.merchantInfo.couponUseType == 1;
        }
    },
    inject: ['parentMethod'],
    watch: {
        // couponList(newValue, oldValue) {
        //     const newList = JSON.parse(JSON.stringify(newValue));
        //     if (!newList.length) return;

        //     // this.list = newList.map((item, index) => {
        //     //     console.log('this.totalPrice', this.totalPrice);
        //     //     const diff = this.totalPrice - item.minAmount;
        //     //     return { ...item, diff };
        //     // });
        //     this.list.sort((a, b) => {
        //         // 返回负数、零或正数
        //         return b.diff - a.diff;
        //     });
        // },
        // totalPrice(newValue, oldValue) {
        //     this.list = this.list.map((item, index) => {
        //         console.log('this.totalPrice', newValue);
        //         const diff = newValue - item.minAmount;
        //         return { ...item, diff };
        //     });
        // },
        money(newVal, oldVal) {
            // 如果有旧的小计金额且新旧金额不相同
            if (oldVal.noDiscountAmount && newVal.noDiscountAmount !== oldVal.noDiscountAmount) {
                this.newPrice = newVal.noDiscountAmount;
            }
        }
    },

    methods: {
        timeFormat(timestamp) {
            if (this.lang === 'zh-hans') {
                return intlDateTimeFormat({ timestamp, format: 'YYYY年MM月DD日' });
            } else {
                return intlDateTimeFormat({ timestamp, format: 'DD MMM,YYYY' });
            }
        },
        cancelBtnFun() {
            this.visible = false;
        },
        async checkoutFun(code) {
            if (!code) {
                return;
            }
            showLoadingToast({ message: this.$t('loading'), forbidClick: true, duration: 0 });
            const res = await coupon_valid({
                merchantId: this.merchantInfo.merchantId,
                couponCode: code,
                mealAndModifierAmount: this.newPrice ? this.newPrice : this.money.noDiscountAmount
            });

            if (res.status === 500 || res.code === '500') {
                closeToast();
                this.$toast(res.message || res.msg);
                return;
            }
            closeToast();
            this.$emit('changeCouponStatus', 1);
            this.couponCode = '';
            useCouponStore().setCouponInfo(res.data);
            this.visible = false;
            this.parentMethod();
        },
        clickItemApply(code) {
            this.checkoutFun(code);
        },
        unavailable(item) {
            return item.availableType;
        }
    }
};
</script>

<style lang="scss" scoped>
.box {
    padding-bottom: 20px;
    .container {
        padding: 0 25px;
        background-color: #f5f5f8;
        .tips {
            padding: 15px 0 20px 0;
            font-size: 13px;
            color: #666666;
        }
        .coupon-list-scroll {
            max-height: 65vh;
            overflow-y: auto;
            overflow-x: hidden;
            -webkit-overflow-scrolling: touch;
        }
        .couponWrp {
            width: 100%;
            .coupon-item {
                margin-bottom: 15px;
                .bodyWrp {
                    background-color: #ffe9b7;
                    border-radius: 10px;
                    font-family: PingFang SC;
                    display: flex;
                    justify-content: space-between;
                    &.bodyWrp-unavailable {
                        background-color: #ffffff;
                        border-bottom-left-radius: 0;
                        border-bottom-right-radius: 0;
                    }
                    &-left {
                        margin-right: 15px;
                        padding: 11px 0 6.5px 15px;
                        box-sizing: border-box;
                        color: #333;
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
                                font-size: 8px;
                                height: 16px;
                                width: 82.5px;
                                background-image: url('../../../assets/images/common/Rectangle.png');
                                background-size: cover; /* 背景图完全覆盖 */
                                background-repeat: no-repeat; /* 不重复 */
                                background-position: center; /* 居中显示 */
                                display: flex;
                                align-items: center;
                                justify-content: center;
                                color: #c38c46;
                            }
                        }
                        &--bottom {
                            font-size: 10px;
                            color: #666666;
                            line-height: #666666;
                            min-height: 22px;
                        }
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
                    padding: 5.5px 12px;
                    font-size: 10px;
                    color: #f55a56;
                    background-color: #ffe1df;
                    border-bottom-left-radius: 10px;
                    border-bottom-right-radius: 10px;
                    box-sizing: border-box;
                }
            }
        }
    }
}

.footer {
    padding: 15px 25px 0 25px;
    .btn {
        width: 77.5px;
        height: 53px;
        border-bottom-right-radius: 15px;
        border-top-right-radius: 15px;
        border-bottom-left-radius: 0;
        border-top-left-radius: 0;
        background-color: #7469f4;
        font-size: 14px;
        font-weight: 600;
        color: #fff;
    }
}
.u-input {
    padding: 0 0 0 15px !important;
    height: 50px;
    border-radius: 15px;
}
:deep(.u-input__content__field-wrapper__field) {
    font-size: 16px !important;
}
</style>
