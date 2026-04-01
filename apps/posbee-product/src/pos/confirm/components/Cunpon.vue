<template>
    <div class="wrapper">
        <div class="wrapper-title" @click="openCoupon">
            <div class="">{{ $t('couponCode') }}</div>
            <div class="pointTips" v-if="status === 1 && showIntegral && !couponInfo.pointsShareEnable">
                <img class="atten" src="../../../assets/images/common/atten.png" alt="coupon code icon" />
                <span>{{ $t('canUseWhile') }}</span>
            </div>
            <img v-if="status === 0" class="icon" src="@/assets/images/common/icon_right.png" alt="next icon" />
        </div>
        <div class="wrapper-after" v-if="status === 1">
            <div class="wrpbox">
                <div class="wrpboxWrp">
                    <div class="iconBody">
                        <img class="icon" src="@/assets/images/common/Subtract.png" alt="icon cunpon" />
                        <div class="text">%</div>
                    </div>
                    <div class="wrpboxText">
                        <div class="text">-${{ numberFilter(couponInfo.discountPrice, "00") }}{{ discountText }}</div>
                        <div class="text">{{ couponInfo.couponCode }}</div>
                    </div>
                </div>
            </div>
            <img class="icon" src="../../../assets/images/common/close_grey.png" @click="removeCoupon" alt="delete icon" />
        </div>

        <LoginModal ref="LoginModal"></LoginModal>
    </div>
</template>

<script>
import { numberFilter } from '@/utils/filter.js';
import LoginModal from '@/components/LoginModal/LoginModal.vue';
import { useMainStore } from '@/store'
import { useCouponStore } from '@/store/coupon'
export default {
    components: {
        LoginModal
    },
    props: {
        // 积分配置
        IntegralSP: {
            type: Object,
            defaulter: () => {
                return {};
            }
        },
        status: {
            type: Number,
            defaulter: 0
        }
    },
    data() {
        return {
            couponCode: '',
            newPrice: null
        };
    },
    computed: {
        merchantInfo() { return useMainStore().merchantInfo },
        isLogin() { return useMainStore().isLogin },
        couponInfo() { return useCouponStore().couponInfo },
        couponList() { return useCouponStore().couponList },
        discountText() {
            const info = this.couponInfo;
            return info.discountType === 2 ? ' (' + this.pointsPrice(info.discountPercent) + '%' + this.$t('off') + ')' : '';
        },
        // 是否显示积分抵扣
        showIntegral() {
            // 启用积分抵扣，并且有抵扣金额 (前提条件积分功能开启)
            return this.IntegralSP.pointsEnable && this.IntegralSP.redeemEnable && this.IntegralSP.redeemNum;
        }
    },
    watch: {
        //监听优惠券列表的变化
        couponList(newVal, oldVal) {
            // console.log('newVal', newVal, oldVal);
            if (JSON.stringify(newVal) == JSON.stringify(oldVal)) {
                return;
            }
            //判断已选择的优惠券是否在可用优惠券列表中
            if (this.couponInfo?.couponId) {
                let obj = newVal.find((item) => item.couponId === this.couponInfo.couponId);
                if (obj) {
                    this.$emit('update:status', 1);
                } else {
                    // 没有匹配的优惠券，重置选中的优惠券
                    useCouponStore().setCouponInfo('');
                }
            } else {
                useCouponStore().setCouponInfo('');
                //重新调用检查购物车
                this.parentMethod();
            }
        },
        couponInfo(newVal) {
            //优惠券为空
            if (!newVal) {
                //重置选中的优惠券
                this.$emit('update:status', 0);
            }
        }
    },
    inject: ['parentMethod'],
    methods: {
        removeCoupon() {
            useCouponStore().setCouponInfo('');
            this.$emit('update:status', 0);
            this.parentMethod();
        },
        openCoupon() {
            if (!this.isLogin) {
                this.$router.push({
                    path: '/pos/login/index',
                    query: {
                        type: 'redirect'
                    }
                });
                return;
            }
            if (this.status === 0) this.$emit('openCouponModal');
        }
    }
};
</script>

<style lang="scss" scoped>
.baseWrp {
    height: 50px;
    border: 0.5px solid #cccccc;
    border-radius: 10px 0 0 10px;
    padding: 0 16px;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    justify-content: center;
    flex: 1;
    :deep(.uni-input-input) {
        font-size: 14px;
        color: #333333;
        line-height: 20px;
    }
}
:deep(.input-placeholder) {
    color: #b3b3b3;
    font-size: 14px;
}

//重置uview的input样式
:deep(.u-input) {
    padding: 0 !important;
    border-radius: 0;
    border: none;
}
.wrapper {
    width: 100%;
    box-sizing: border-box;
    &-title {
        font-size: 18px;
        font-weight: 500;
        line-height: 22.4px;
        @include space-between;
        .atten {
            width: 12px;
            height: 12px;
            margin-right: 5px;
        }
        .pointTips {
            display: flex;
            align-items: center;
            color: #999999;
            font-size: 12px;
            font-weight: 400;
        }
        .icon {
            width: 18px;
            height: 18px;
            margin-left: 10px;
        }
    }
    &-after {
        margin-top: 12px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        background-color: #ffe1df;
        color: #f55a56;
        padding: 0 10px;
        box-sizing: border-box;
        border-radius: 10px;
        .wrpbox {
            width: 275px;
            height: 60px;
            border-radius: 6px;
            display: flex;
            align-items: center;
            box-sizing: border-box;
            justify-content: space-between;
        }
        .wrpboxWrp {
            font-size: 14px;
            font-weight: 600;
            display: flex;
            align-items: center;
            .iconBody {
                height: 40px;
                width: 40px;
                min-width: 40px;
                border-radius: 50%;
                background-color: #ffffff;
                margin-right: 10px;
                display: flex;
                justify-content: center;
                align-items: center;
                position: relative;
                .icon {
                    width: 20px;
                    height: 15px;
                }
                .text {
                    position: absolute;
                    z-index: 10;
                    font-size: 9px;
                    color: #ffffff;
                    font-family: PingFang SC;
                }
            }
            .wrpboxText {
                display: flex;
                flex-direction: column;
                justify-content: space-between;
                .text {
                    font-size: 16px;
                    font-weight: 500;
                }
            }
        }
        .text-ver {
            font-size: 12px;
            font-weight: 400;
        }
        .icon {
            width: 24px;
            height: 24px;
        }
    }
}
</style>
