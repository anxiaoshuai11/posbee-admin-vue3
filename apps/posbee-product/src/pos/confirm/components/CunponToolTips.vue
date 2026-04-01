<template>
    <div class="cunponWrp" @click="clickJudge">
        <div class="container d-flex">
            <div class="red fw-bold fs-16">
                {{ $t('coupons') }}
            </div>
            <div class="d-flex ml-20 fs-26">
                <span class="red" style="margin-right: 5px;">{{ $t('applyCouponInCart') }}</span>
                <span style="font-size: 14px; color: #F55A56;">></span>
            </div>
        </div>

        <div class="coupon-scroll hide-scrollbar">
            <div class="mt-14 d-flex coupon-list">
                <div class="item" v-for="item in couponList" :key="item.couponId || item.code">
                    <div class="iconBody">
                        <img class="icon" src="@/assets/images/common/Subtract.png" alt="icon cunpon" />
                        <div class="text">%</div>
                    </div>
                    <div class="d-flex align-items-center">
                        <div class="red fs-20 fw-bold">
                            {{ item.code }}
                        </div>
                        <div class="cut-line"></div>
                        <div class="red fs-20 fw-bold">
                            <span class="mr-6">{{ discountTypeText(item) }}</span>
                            <span class="per-off" style="margin-left: 5px">{{ $t('off') }}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import { useMainStore } from '@/store'

export default {
    props: {
        couponList: {
            type: Array,
            default: () => []
        }
    },
    data() {
        return {
            showSingle: false
        };
    },
    computed: {
        isLogin() { return useMainStore().isLogin },
        discountTypeText() {
            return (item) => (item.discountType === 1 ? `${this.yuanPrice(item.discountAmount)}` : `${this.pointsPrice(item.discountPercent)}%`);
        },
        calculateStr() {
            const coupons = this.couponList;
            const discountTypeCounts = {};
            let discountType1MaxAmount = 0;
            let discountType2MaxPercent = 0;

            // 遍历优惠券数组，统计每种discountType的数量和最大值
            coupons.forEach((coupon) => {
                if (!discountTypeCounts[coupon.discountType]) {
                    discountTypeCounts[coupon.discountType] = 0;
                }
                discountTypeCounts[coupon.discountType]++;

                if (coupon.discountType === 1) {
                    discountType1MaxAmount = Math.max(discountType1MaxAmount, coupon.discountAmount);
                } else if (coupon.discountType === 2) {
                    discountType2MaxPercent = Math.max(discountType2MaxPercent, coupon.discountPercent);
                }
            });

            // 根据discountType的数量和值来确定str的值
            let str = '';
            this.showSingle = false;
            const discountTypeCount = Object.keys(discountTypeCounts).length;
            if (discountTypeCount === 1) {
                // 如果只有一种discountType，根据类型选取最大值
                if (Object.keys(discountTypeCounts)[0] === '1') {
                    str = this.yuanPrice(discountType1MaxAmount);
                } else if (Object.keys(discountTypeCounts)[0] === '2') {
                    str = this.pointsPrice(discountType2MaxPercent) + '%';
                }
            } else {
                // 如果有多种discountType，str为空
                this.showSingle = true;
            }
            return str;
        }
    },
    methods: {
        clickJudge() {
            if (this.isLogin) {
                this.$emit('click');
            } else {
                this.$router.push({
                    path: '/pos/login/index',
                    query: {
                        type: 'redirect'
                    }
                });
            }
        }
    }
};
</script>

<style lang="scss" scoped>
.cunponWrp {
    padding: 6px 20px;
    background-color: #ffe1df;
    box-sizing: border-box;
}
.container {
    position: relative;
}

.coupon-scroll {
    overflow-x: auto;
    overflow-y: hidden;
    -webkit-overflow-scrolling: touch;
}

.coupon-list {
    width: max-content;
    flex-wrap: nowrap;
}

.item {
    margin-right: 10px;
    padding: 3px 5px;
    display: flex;
    align-items: center;
    width: fit-content;
    border-radius: 5px;
    background-color: #ffffff;
    .iconBody {
        margin-right: 5px;
        display: flex;
        justify-content: center;
        align-items: center;
        position: relative;
        .icon {
            width: 13px;
            height: 10px;
        }
        .text {
            position: absolute;
            z-index: 10;
            font-size: 6px;
            color: #ffffff;
            font-family: PingFang SC;
        }
    }
}

.red {
    color: #f55a56;
}

.cut-line {
    margin: 0 5px;
    height: 8px;
    border-right: 2px solid #f55a56;
}

.d-flex {
    display: flex;
}

.justify-content-between {
    justify-content: space-between;
}

.align-items-center {
    align-items: center;
}

.mr-6 {
    margin-right: 3px;
}

.mt-14 {
    margin-top: 7px;
}

.fs-20 {
    font-size: 11px;
}

.fs-26 {
    font-size: 14px;
}
.fs-16 {
    font-size: 16px;
}

.fw-bold {
    font-weight: bold;
}

.ml-20 {
    margin-left: 10px;
}
</style>
