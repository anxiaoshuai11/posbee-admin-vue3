<template>
    <div class="footer">
        <!-- <div class="footer--taste" v-if="modifierDTOList.length">
            <span class="u-text-1">
                {{ $t('selected') }}：
                <span v-for="(modifier, index) in modifierDTOList" :key="index">
                    {{ modifier.name }}
                    <span v-show="modifier.price">(${{ modifier.price / 100 }})</span>
                    <span class="red" v-show="modifier.quantity > 1">x{{ modifier.quantity }}</span>
                    <span class="m5" v-show="index + 1 < modifierDTOList.length">/</span>
                </span>
            </span>
        </div> -->
        <NumberBox v-if="!hideNumberBoxStatus && !isFree" :initNum="initNum" :disabled="isPoints && initNum > 1" class="numbBox" ref="NumberBox" :min="1" v-bind="$attrs"></NumberBox>
        <div class="footer--container">
            <div class="footer--container--box">
                <u-button class="footer-addBtn" :disabled="disabled" @click="clickAddCartd">
                    <div class="bogo-content" v-if="isBogo && !isPoints">
                        <a href="javascript:void(0);" aria-label="button" class="text">
                            {{ isUpdate ? $t('updateCart') : $t('addNumToCart', { x: initNum * 2 }) }}
                        </a>
                        <div class="point">·</div>
                        <div class="footer-priceWrp">
                            <div class="footer-priceWrp-price">{{ getRealTotal() }}</div>
                        </div>
                    </div>
                    <div class="footer-addBtn-content" v-else-if="!disabled">
                        <span class="text">
                            {{ isUpdate ? $t('updateCart') : $t('addToCart') }}
                        </span>

                        <div class="point">·</div>
                        <div class="footer-priceWrp">
                            <div class="footer-priceWrp-price">{{ getRealTotal() }}</div>
                        </div>
                    </div>
                    <div v-else>
                        <div class="footer-priceWrp-price">{{ disabledText }}</div>
                    </div>
                </u-button>
            </div>
        </div>
    </div>
</template>

<script>
import NumberBox from './NumberBox.vue';
import { numberFilter } from '@/utils/filter.js';
export default {
    components: {
        NumberBox
    },
    data() {
        return {};
    },
    props: {
        price: {
            type: [Number, String],
            default: 0
        },
        isUpdate: {
            type: Boolean,
            default: false
        },
        disabled: {
            type: Boolean,
            default: false
        },
        modifierDTOList: {
            type: Array,
            default: () => []
        },
        name: {
            type: String,
            default: ''
        },
        isPoints: {
            type: Boolean,
            default: false
        },
        point: {
            type: [Number, String],
            default: 0
        },
        modifierPointCount: {
            type: [Number, String],
            default: 0
        },
        disabledText: {
            type: String,
            default: ''
        },
        initNum: {
            type: [Number, String],
            default: 1
        },

        isBogo: {
            type: Boolean,
            default: false
        },
        isFree: {
            type: Boolean,
            default: false
        }
    },
    computed: {
        hideNumberBoxStatus() {
            if (this.isPoints && this.initNum <= 1) {
                return true;
            }
            if (this.isBogo && !this.isUpdate) {
                return true;
            }
            return false;
        }
    },
    methods: {
        clickAddCartd() {
            this.$emit('clickAddCartd');
        },
        getRealTotal() {
            if (this.isFree) {
                return this.$t('free');
            }
            const pointValue = `${this.point * this.initNum} ${this.$t('pts', { needDouble: this.point != 1 ? 's' : '' })}${
                this.modifierPointCount > 0 ? ' & $' + numberFilter(this.modifierPointCount) : ''
            }`;
            const price = `$${numberFilter(this.price)}`;
            return this.isPoints ? pointValue : price;
        }
    }
};
</script>

<style lang="scss" scoped>
.footer {
    max-width: 750px;
    width: 100%;
    background-color: #ffffff;
    position: fixed;
    bottom: 0;

    left: 50%;
    transform: translateX(-50%);
    box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.05);

    .numbBox {
        position: absolute;
        top: -68px;
        left: 50%;
        transform: translate(-50%, 0);
        z-index: 99;
    }

    &--container {
        height: 81px;
        padding: 10px;
        box-sizing: border-box;

        &--box {
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
    }

    &--taste {
        height: 40px;
        padding: 11.5px 16.5px;
        font-size: 12px;
        color: #333;
        box-sizing: border-box;
        background: #e6e2fd;
    }

    &-addBtn {
        flex: 1;
        height: 55px;

        background-color: #7469f4;
        @include flex;
        border-radius: 28px;
        .bogo-content {
            display: flex;
            align-items: center;
            .text {
                color: #ffffff;
                font-weight: 600;
                font-size: 20px;
            }
            .point {
                font-size: 18px;
                color: #ffffff;
                margin: 0 7px;
            }
        }
        &-content {
            display: flex;
            align-items: center;

            .text {
                color: #ffffff;
                font-weight: 600;
                font-size: 20px;
            }

            .point {
                font-size: 18px;
                color: #ffffff;
                margin: 0 7px;
            }
        }
    }

    &-priceWrp {
        &-price {
            color: #ffffff;
            font-size: 20px;
            font-weight: 600;
            line-height: 25px;
        }
    }

    .red {
        color: #f55a56;
        margin-left: 4px;
        display: inline-block;
    }

    .m5 {
        margin: 0 4px;
        display: inline-block;
    }
}

.u-text-1 {
    white-space: nowrap;
    /* 禁止换行 */
    overflow: hidden;
    /* 超出部分隐藏 */
    text-overflow: ellipsis;
    width: 100%;
    display: block;
}
</style>
