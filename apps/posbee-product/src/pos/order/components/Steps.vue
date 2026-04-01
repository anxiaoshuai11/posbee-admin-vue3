<template>
    <div class="step">
        <div class="step-content">
            <div class="step-item">
                <div class="step-item-title">
                    <div class="step-item-title-value">
                        {{ $t('freeItemOver', { x: count }) }}
                    </div>
                </div>
                <div class="step-item-content">
                    <van-progress :percentage="percentage" color="#78B937" :show-pivot="true" :pivot-text="`${percentage}%`" :stroke-width="8" />
                </div>
                <div class="step-item-content-text" v-if="percentage < 100" v-html="formatAwayTogetFree"></div>
            </div>
            <div class="step-btn active" @click="applyFreeItem">
                {{ $t('applyFreeItem') }}
            </div>
        </div>
    </div>
</template>
<script>
import { divide100 } from '@/utils/calculate';
import { useMainStore } from '@/store'

export default {
    props: {
        item: {
            type: Object,
            default: () => {}
        },
        fullAmountGiftList: {
            type: Array,
            default: () => []
        }
    },
    computed: {
        cartTotal() { return useMainStore().cartTotal },
        usableCart() { return useMainStore().usableCart },
        totalCartMoney() { return useMainStore().totalCartMoney },
        // 根据totalCartMoney判断当前处于哪个阶段
        // 需要前一个档位达到100%，且下一个档位达到30%才切换到下一档
        currentStage() {
            const money = this.totalCartMoney / 100 || 0;
            const list = Array.isArray(this.fullAmountGiftList) ? this.fullAmountGiftList : [];
            if (!list.length) {
                return 0;
            }
            // 从第一个档位开始检查
            for (let i = 0; i < list.length - 1; i += 1) {
                const current = list[i]?.minimumSpendAmount ?? 0;
                const next = list[i + 1]?.minimumSpendAmount ?? 0;
                // 需要同时满足：1. 当前档位达到100% 2. 下一档位达到30%
                const reachedCurrent = money >= current;
                const reachedNext30 = money >= next * 0.3;
                // 如果两个条件都满足，继续检查下一档位；否则停留在当前档位
                if (!reachedCurrent || !reachedNext30) {
                    return i;
                }
            }

            return list.length - 1;
        },
        // 当前阶段的目标值
        count() {
            const current = this.fullAmountGiftList[this.currentStage];
            return current ? current.minimumSpendAmount : 0;
        },
        // 计算进度条百分比
        percentage() {
            const money = divide100(this.totalCartMoney) || 0;
            const target = this.count;
            const num = (money / target) * 100;
            const percentage = Math.floor(num);
            return Math.min(Math.max(percentage, 0), 100); // 限制在0-100%之间
        },
        active() {
            return divide100(this.totalCartMoney) >= this.fullAmountGiftList[0].minimumSpendAmount;
        },
        distanceMoney() {
            return this.count - divide100(this.totalCartMoney);
        },
        formatAwayTogetFree() {
            // 生成带有高亮money部分的提示文本
            const totalNum = String((this.count - divide100(this.totalCartMoney)).toFixed(2));
            // 生成html字符串，{money}用span加style高亮
            const textSpan = `<span style="color:#F55A56; font-weight:bold;font-size: 16px;">$${totalNum}</span>`;
            return this.currentStage ? this.$t('awayToUpdateFree', {money: textSpan}) : this.$t('awayTogetFree', {money: textSpan});
        }
    },
    data() {
        return {
            list: [
                {
                    id: 1,
                    count: 3000
                },
                {
                    id: 2,
                    count: 20000
                },
                {
                    id: 3,
                    count: 40000
                }
            ]
        };
    },
    methods: {
        applyFreeItem() {
            // if (!this.active) {
            //     return;
            // }
            this.$emit('applyFreeItem');
        },
        divide100(num) {
            return divide100(num);
        }
    }
};
</script>
<style lang="scss" scoped>
.step {
    max-width: 750px;
    width: 100%;
    padding: 0 10px 10px 10px;
    position: fixed;
    bottom: 0;
    left: 50%;
    transform: translateX(-50%);
    box-sizing: border-box;
    z-index: 99;
    height: 167px;
    background-color: #ffffff;
    display: flex;
    flex-direction: column;
    box-shadow: 0 -1px 6px rgba(0, 0, 0, 0.3);
    &-content {
        display: flex;
        height: 78px;
        width: 100%;
        align-items: center;
    }
    &-item {
        flex: 1;
        height: 100%;
        background-color: #fff;
        display: flex;
        flex-direction: column;
        justify-content: center;
        &-title {
            display: flex;
            justify-content: space-between;
            margin-bottom: 7px;
            &-value {
                font-size: 12px;
                font-weight: 300;
                color: #333333;
            }
        }
        &-content-text {
            font-size: 14px;
            font-weight: 500;
            margin: 5px 0 10px 0;
            color: #111111;
        }
    }

    &-btn {
        height: 45px;
        margin-left: 21.5px;
        border-radius: 25px;
        color: #fff;
        font-size: 13px;
        font-weight: 500;
        display: flex;
        justify-content: center;
        align-items: center;
        background-color: #8c8c8c;
        text-align: center;
        white-space: pre-line;
        padding: 4.5px 15px;
        box-sizing: border-box;
    }

    .active {
        background-color: #ff52a1;
    }
}
</style>
