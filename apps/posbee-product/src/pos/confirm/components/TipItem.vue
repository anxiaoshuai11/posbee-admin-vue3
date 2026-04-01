<template>
    <div class="otherWrp">
        <div class="otherWrp-title title">
            {{ $t('tip') }}
        </div>
        <div class="otherWrp--contentWrp hide-scrollbar" role="region" :aria-label="$t('tip')">
            <div class="tips-content">
                <!-- 小费 -->
                <div
                    class="btn"
                    :class="{ 'btn-active': active === index }"
                    @click="selectTipFun(index)"
                    v-for="(item, index) in tipList"
                    :key="index"
                >
                    <span v-if="item.tipPercentage">{{ tipPercentageLabel(item.tipPercentage) }}</span>
                    <span v-if="(item.tip && item.tipPercentage) || !item.tipPercentage">${{ numberFilter(item.tip, "00") }}</span>
                </div>
                <!-- 自定义小费 -->
                <div class="btn" role="button" :class="{ 'btn-active': activeCustom }" v-if="customtip.isOpen" @click="customizeFun">
                    <span v-if="(price && activeCustom) || price == 0">$ {{ numberFilter(price, "00") }}</span>
                    <span>{{ tipPercentageLabel(customtip.tipPercentage) }}</span>
                </div>
            </div>
        </div>
        <TipModal ref="TipModal" @confirm="tipConfirm" @cancel="tipCancel" v-model="price"></TipModal>
    </div>
</template>

<script>
import TipModal from './TipModal.vue';
export default {
    components: {
        TipModal
    },
    props: {
        // 小费配置
        tipSettings: {
            type: Array,
            default: () => {
                return [];
            }
        },
        // 小费百分比
        tipPercent: {
            type: [Number, String],
            default: 0
        },
        // 小费金额
        tipAmount: {
            type: [Number, String],
            default: 0
        }
    },
    data() {
        return {
            active: 0,
            price: null,
            beforeActive: 0
        };
    },
    computed: {
        // 已启用小费
        tipList() {
            return this.tipSettings?.filter((item, index) => item.tipPercentage !== 'diyTip').filter((v) => v.isOpen) || [];
        },
        // 自定义小费
        customtip() {
            let custom = {
                isOpen: false,
                tipPercentage: ''
            };
            if (this.tipSettings?.length) {
                custom = this.tipSettings[this.tipSettings.length];
            } else {
                return custom;
            }
            return this.tipSettings[this.tipSettings.length - 1];
        },
        activeCustom() {
            return this.active === this.tipList?.length;
        }
    },
    // watch: {
    //     tipAmount: {
    //         handler(newValue) {
    //             // 金额为0 百分比为0 有影响
    //             // this.tipList.some((item, index) => {
    //             //     if (item.tip === newValue) {
    //             //         this.active = index;
    //             //     }
    //             // });
    //         }
    //     }
    // },
    methods: {
        //选择小费
        selectTipFun(index) {
            this.active = index;
            this.beforeActive = index;
            // 修改配置菜单中小费的固定值
            if (!this.tipSettings?.length) return;
            let tipAmount = this.tipList[index].tip ? this.tipList[index].tip : 0;
            let tipPercent = this.tipList[index].tipPercentage;
            this.$emit('update:tipAmount', tipAmount);
            clearTimeout(this._tipDebounceTimer);
            this._tipDebounceTimer = setTimeout(() => {
                this.$emit('setTipPercent', {
                    tipAmount,
                    tipPercent: isNaN(Number(tipPercent)) ? '0' : tipPercent,
                    tipIndex: index
                });
            }, 500);
        },
        // 点击自定义小费并点击确认弹框触发
        customizeFun() {
            this.active = this.tipList?.length;
            this.$refs['TipModal'].visible = true;
        },
        tipConfirm(val) {
            this.price = val;
            this.beforeActive = this.active;
            this.$emit('update:tipAmount', val);
            this.$emit('setTipAmount', this.price);
            // /* TODO: use lodash debounce */ uni.$u.debounce(() => {
            //     this.$emit('setTipPercent', {
            //         tipPercent: ''
            //     });
            // });
        },
        /**
         * 小费百分比展示：数字/已是「xx%」的字符串直接显示，避免 $t('18%') 触发 intlify 告警；
         * 仅 noTip、diyTip 走多语言。
         */
        tipPercentageLabel(raw) {
            if (raw === 'noTip' || raw === 'diyTip') {
                return this.$t(raw);
            }
            if (raw === null || raw === undefined || raw === '') {
                return '';
            }
            const s = String(raw).trim();
            if (s.endsWith('%')) {
                return s;
            }
            const n = Number(s);
            if (!Number.isNaN(n)) {
                return `${n}%`;
            }
            return s;
        },
        tipCancel() {
            this.active = this.beforeActive;
        }
    }
};
</script>

<style lang="scss" scoped>
.otherWrp {
    &-title {
        width: inherit;
        margin-bottom: 21px;

        @include flex-start;
    }

    &--contentWrp {
        width: 100%;
        min-width: 0;
        overflow-x: auto;
        overflow-y: hidden;
        -webkit-overflow-scrolling: touch;
        .tips-content {
            display: flex;
            flex-wrap: nowrap;
            .btn {
                flex-shrink: 0;
                width: fit-content;
                min-width: 86px;
                padding: 0 5px;
                height: 86px;
                display: flex;
                flex-direction: column;
                justify-content: center;
                align-items: center;
                border: 1px solid #e5e5e5;
                border-radius: 10px;
                box-sizing: border-box;
                margin-right: 5px;
                font-size: 16px;
                color: #666;
                & > span:first-child {
                    font-size: 16px;
                    color: #000;
                    font-weight: 500;
                    line-height: 19.5px;
                }

                & > span:nth-child(2) {
                    font-size: 12px;
                    margin-top: 5px;
                }
            }
        }
    }

    .btn-active {
        position: relative;
        border: 1px solid #d4d0ff !important;
        color: #7469f4 !important;
        & > span:first-child {
            color: #7469f4 !important;
        }
    }
}

.title {
    display: flex;
    align-items: center;
    font-size: 18px;
    font-weight: 500;
    line-height: 22.4px;

    .tipicon {
        width: 20px;
        height: 20px;
        margin-right: 2.5px;
    }
}
</style>
