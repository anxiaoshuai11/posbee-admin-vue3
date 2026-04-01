<template>
    <Modal :value="visible" :title="title" :showBtn="false" :mode="false" @input="visible = $event" @close="$emit('cancel')">
        <template #content>
            <div class="box">
                <div class="noticeWrp" ref="noticeRef" v-if="announcement">
                    <div class="scroll-view-y" style="overflow-y: auto;">
                        <div class="notice">
                            {{ announcement }}
                        </div>
                    </div>
                    <!-- <div class="line" v-if="couponList.length"></div> -->
                </div>
                <div class="" v-if="couponList.length && couponVisible && (!merchantInfo.giftPromoBannerEnable || triggeringCoupons)">
                    <div class="headWrp">
                        <div class="iconBody">
                            <img class="icon" src="../../assets/images/common/Subtract.png" alt="icon cunpon" />
                            <div class="text">%</div>
                        </div>
                        <span class="text">{{ $t('couponTitledis') }}</span>
                    </div>
                    <div class="scroll-view-y" style="overflow-y: auto;">
                        <div class="couponWrp" :style="{ maxHeight: `${couponListMaxHeight}px` }">
                            <div class="bodyWrp" v-for="(item, index) in couponList" :key="item.couponId">
                                <div class="bodyWrp--header">
                                    <div class="discount">{{ discountTypeText(item) }} {{ $t('off') }}</div>
                                    <div class="memberOnly" v-if="item.userType === 2">{{ $t('newMemberExclusive') }}</div>
                                </div>
                                <div class="bodyWrp--bottom">
                                    <span>{{ item.code }} | {{ minMountText(item) }}.</span>
                                    <span v-if="item.endTime" style="margin-right: 5px">{{ $t('validUntil') }}</span>
                                    <span v-if="item.endTime">{{ timeFormat(item.endTime) }}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="footer" role="footer">
                        <div v-if="showFooter && diningStyleVO.length" class="footer--btn" role="button" @click.stop="$emit('jumpTo')">
                            <a href="javascript:void(0);" role="button">
                                <span class="text">{{ $t('immediatelyOrde') }}</span>
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </template>
    </Modal>
</template>

<script>
import { intlDateTimeFormat } from '@/utils/time.js';
import { useMainStore, useLanguageStore } from '@/store';

export default {
    name: 'CunponModal',
    props: {
        title: {
            type: String,
            default: ''
        },
        announcement: {
            type: String,
            default: ''
        },
        couponList: {
            type: Array,
            default: () => []
        },
        triggeringCoupons: {
            type: Boolean,
            default: false
        },
        showFooter: {
            type: Boolean,
            default: true
        }
    },
    data() {
        return {
            visible: false,
            couponListMaxHeight: ''
        };
    },
    watch: {
        visible(newValue, oldValue) {
            if (newValue) {
                setTimeout(() => {
                    this.getCouponListMaxHeight();
                    window.addEventListener('resize', this.getCouponListMaxHeight); // 窗口调整大小时更新高度
                }, 100);
            }
        },
        // 两个 v-if 都为 false 时直接关闭弹窗
        hasAnyContent(val) {
            if (this.visible && !val) {
                this.visible = false;
            }
        }
    },
    beforeUnmount() {
        window.removeEventListener('resize', this.getCouponListMaxHeight); // 组件销毁前移除事件监听
    },
    computed: {
        merchantInfo() { return useMainStore().merchantInfo; },
        userInfo() { return useMainStore().userInfo; },
        lang() { return useLanguageStore().lang; },
        diningStyleVO() { return useMainStore().diningStyleVO; },
        discountTypeText() {
            return (item) => (item.discountType === 1 ? `$${this.yuanPrice(item.discountAmount)}` : `${this.pointsPrice(item.discountPercent)}%`);
        },
        minMountText() {
            return (item) => (item.purchaseType === 1 ? this.$t('noMinConsumption') : this.$t('minOrderPrice', { xxx: this.yuanPrice(item.minAmount) }));
        },
        backgroundStyle() {
            // 动态生成背景图片路径
            const imagePath = `@/assets/images/common/icon_new_member_${this.lang}.png`;
            return { backgroundImage: `url(${imagePath})` };
        },
        formatDate() {
            return (item) => (this.lang == 'en' ? $dayjs(item.endTime).format('DD MMM,YYYY') : $dayjs(item.endTime).format('YYYY年MM月DD日'));
        },
        couponVisible() {
            return this.merchantInfo.couponOoShowType == 1 || (this.merchantInfo.couponOoShowType == 2 && this.userInfo?.id);
        },
        // 两个 v-if 条件：公告 与 优惠券区域，任一为 true 则有内容展示
        hasAnnouncement() {
            return !!this.announcement;
        },
        hasCouponContent() {
            return this.couponList.length && this.couponVisible && (!this.merchantInfo.giftPromoBannerEnable || this.triggeringCoupons);
        },
        hasAnyContent() {
            return this.hasAnnouncement || this.hasCouponContent;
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
            this.$emit('update:showCouponBottom', true);
        },
        getCouponListMaxHeight() {
            let modalMaxHeight = 0; //弹窗内容最大高度
            (() => { const res = { windowHeight: window.innerHeight, windowWidth: window.innerWidth }; 
                    // 设置 elementHeight 为屏幕高度
                    modalMaxHeight = Math.floor(res.windowHeight * 0.75);
                 })();
            const noticeRef = document.querySelector('.noticeWrp');
            const couponHeadHeight = 68; //优惠券头高度
            if (noticeRef) {
                //弹窗内容最大高度 - 公告内容高度 - 优惠券头高度
                const noticeHeight = noticeRef.offsetHeight; //公告内容高度
                this.couponListMaxHeight = modalMaxHeight - noticeHeight - couponHeadHeight;
            } else {
                //弹窗内容最大高度 - 优惠券头高度
                this.couponListMaxHeight = modalMaxHeight - couponHeadHeight;
            }
        }
    }
};
</script>

<style lang="scss" scoped>
.box {
    padding-bottom: 20px;
    // max-height: 90vh;
}
.iconBody {
    flex-shrink: 0;
    height: 30px;
    width: 30px;
    min-width: 30px;
    border-radius: 50%;
    background-color: #ffe1df;
    margin-right: 8px;
    display: flex;
    justify-content: center;
    align-items: center;
    position: relative;
    .icon {
        width: 17px;
        height: 13px;
    }
    .text {
        position: absolute;
        z-index: 10;
        font-size: 9px;
        color: #ffffff !important;
        font-family: PingFang SC;
        font-size: 7px !important;
    }
}
.noticeWrp {
    margin: 0 15px;
    .notice {
        padding: 0 10px 0 5px;
        max-height: 30vh;
        font-size: 14px;
        color: #666666;
        white-space: pre-wrap; /* 保留空格和换行符 */
        word-wrap: break-word; /* 在必要时进行单词换行 */
        margin-bottom: 15px;
    }
    .line {
        margin: 20px 0 15px 0;
        // border-bottom: 1px solid #e6e6e6;
    }
}
.headWrp {
    display: flex;
    align-items: center;
    margin: 0 21px 19px;
    font-family: PingFang SC;
    .text {
        font-size: 14px;
        color: #333333;
        font-weight: 400;
    }
}
.couponWrp {
    width: 99%;
}
.bodyWrp {
    background-color: #ffedc5;
    border-radius: 10px;
    font-family: PingFang SC;
    margin: 0 25px 10px 25px;
    padding: 10px;
    display: flex;
    flex-direction: column;
    justify-content: center;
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
            padding: 3px 7px;

            background-image: url('../../assets/images/common/Rectangle.png');
            background-size: 98% 100%; /* 背景图完全覆盖 */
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
        line-height: 25px;
        min-height: 22px;
    }
}
.footer {
    margin-top: 19px;
    margin-bottom: 12px;
    font-family: PingFang SC;
    &--btn {
        width: 140px;
        height: 41px;
        line-height: 41px;
        border-radius: 30px;
        background-color: #7469f4;
        margin: 0 auto;
        text-align: center;
        .text {
            font-size: 15px;
            font-weight: 500;
            color: #fff;
        }
    }
}
</style>
