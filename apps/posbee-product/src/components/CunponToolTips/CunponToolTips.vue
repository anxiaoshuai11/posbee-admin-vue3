<template>
    <div class="d-flex" @click="$emit('click')">
        <div class="item-box d-flex justify-content-between" v-if="couponList.length === 1">
            <div class="d-flex align-items-center">
                <div class="iconBody">
                    <img class="icon" src="../../assets/images/common/Subtract.png" alt="icon cunpon" />
                    <div class="text">%</div>
                </div>
                <div class="text mr-20 text-nowrap">
                    {{ discountTypeText(couponList[0]) }}
                    <span class="text" v-show="couponList[0].discountType !== 1" style="margin-left: 5px">{{ $t('off') }}</span>
                </div>
                <div class="text fw-normal" v-if="couponList[0].userType === 2">{{ $t('newMemberExclusive') }}</div>
            </div>
            <span class="rightIcon">›</span>
        </div>
        <div v-else class="scroll-view-x hide-scrollbar">
            <div class="d-flex">
                <div class="item-box d-flex align-items-center" v-for="item in couponList">
                    <div class="iconBody">
                        <img class="icon" src="../../assets/images/common/Subtract.png" alt="icon cunpon" />
                        <div class="text">%</div>
                    </div>
                    <div class="text">
                        {{ item.code }}
                    </div>
                    <div class="cut-line"></div>
                    <div class="text mr-40 text-nowrap">
                        <span class="mr-6">{{ discountTypeText(item) }}</span>
                        <span class="text" style="margin-left: 5px">{{ $t('off') }}</span>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import { useMainStore } from '@/store';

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
        isLogin() { return useMainStore().isLogin; },
        discountTypeText() {
            return (item) => (item.discountType === 1 ? `$${this.yuanPrice(item.discountAmount)}` : `${this.pointsPrice(item.discountPercent)}%`);
        }
    },
    methods: {}
};
</script>

<style lang="scss" scoped>
.d-flex {
    display: flex;
}
.justify-content-between {
    justify-content: space-between;
}
.align-items-center {
    align-items: center;
}
.item-box {
    flex: 1;
    margin-right: 5px;
    padding: 5px 10px 5px 5px;
    position: relative;
    background-color: #ffe1df;
    padding-left: 5px;
    box-sizing: border-box;
    border-radius: 30px;
}

.iconBody {
    height: 40px;
    width: 40px;
    min-width: 40px;
    border-radius: 50%;
    background-color: #ffffff;
    margin-right: 14px;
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
.text {
    font-size: 14px;
    font-weight: 600;
    color: #f55a56;
}
.text-nowrap {
    white-space: nowrap;
}
.cut-line {
    margin: 0 5px;
    height: 13px;
    border-right: 2px solid #f55a56;
}
.mr-6 {
    margin-right: 3px;
}
.mr-20 {
    margin-right: 10px;
}

.mr-40 {
    margin-right: 20px;
}

.mt-14 {
    margin-top: 7px;
}

.fs-20 {
    font-size: 10px;
}
.fw-normal {
    font-weight: normal;
}
.fw-bold {
    font-weight: bold;
}
.rightIcon {
    width: 20px;
}

.scroll-view-x {
    overflow-x: auto;
    overflow-y: hidden;
    -webkit-overflow-scrolling: touch;
}
</style>
