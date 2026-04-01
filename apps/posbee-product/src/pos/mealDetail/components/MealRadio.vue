<template>
    <!-- 规格 -->
    <a href="javascript:void(0);" class="radio" role="button" @click="onClick" v-show="(isPoints && item.point) || !isPoints">
        <div class="price-left">
            <div class="label text-container">
                <div class="name">
                    <div class="name-text">{{ $t(item.name) }}</div>
                    <div :class="lang === 'es' ? 'esBuyOneGetOne' : 'buyOneGetOne'" v-if="item.bogoSettingId && !isPoints">
                        {{ $t('buyOneGetOne') }}
                    </div>
                    <StockTag v-if="isShowTag" style="margin-left: 8px" :text="repertoryText"></StockTag>
                </div>
                <!--   规格状态   -->
            </div>
            <div class="price" v-if="!isPoints">
                ${{ numberFilter(item.price, "00") }}
                <span class="realPrice" v-if="item.happyHourDiscountRate">${{ numberFilter(item.priceBeforeHappyHour, "00") }}</span>
            </div>

            <div class="price" v-else>
                <img src="@/assets/images/order/gifts.svg" alt="gift" class="price-img" />
                <span class="price-text">
                    {{ formatPoints(item.point) }}
                </span>
            </div>
        </div>

        <div v-if="noEnough">
            <span class="points-not-enough">{{ $t('pointsNotEnough') }}</span>
        </div>

        <div v-else class="radio--round" :class="active ? 'radio-active' : ''">
            <img class="image" src="@/assets/images/common/icon_check.svg" v-show="active" alt="check icon" />
        </div>
    </a>
</template>

<script>
import StockTag from '@/components/StockTag/StockTag.vue';
import { numberFilter } from '@/utils/filter.js';
import { useMainStore } from '@/store'
import { useLanguageStore } from '@/store/language'
export default {
    components: {
        StockTag
    },
    props: {
        isPoints: {
            type: Boolean,
            default: false
        },
        item: {
            type: Object,
            default: () => {
                return {};
            }
        },
        value: {
            type: [Number, String],
            default: 0
        },
        isUpdate: {
            type: Boolean,
            default: false
        }
    },
    data() {
        return {
            selectId: 0
        };
    },
    computed: {
        lang() { return useLanguageStore().lang },
        userInfo() { return useMainStore().userInfo },
        availablePoints() { return useMainStore().availablePoints },
        active() {
            return this.value === this.item.id;
        },
        repertoryText() {
            let text;
            switch (this.item.repertoryType) {
                case 2:
                    if (this.item.usableSaleNum < 5 && this.item.usableSaleNum > 0) text = this.$t('food.inventoryTightness');
                    if (this.item.usableSaleNum <= 0) text = this.$t('soldOutMessage');
                    break;
                case 3:
                    text = this.$t('soldOutMessage');
                    break;
                default:
                    break;
            }
            return text;
        },
        // 库存不是有货不限库存的状态就显示tag
        isShowTag() {
            let isShow = false;
            switch (this.item.repertoryType) {
                case 2:
                    isShow = this.item.usableSaleNum < 5;
                    break;
                case 3:
                    isShow = true;
                    break;
                default:
                    break;
            }
            return isShow;
        },
        totalPoint() {
            return this.userInfo.totalPoints;
        },
        noEnough() {
            const query = JSON.parse(sessionStorage.getItem('query'));
            return (
                (this.isUpdate && this.isPoints && this.availablePoints + query.point * query.quantity < this.item.point) || (!this.isUpdate && this.isPoints && this.availablePoints < this.item.point)
            );
        }
    },
    watch: {
        value: {
            handler(newVal, oldVal) {
                this.$emit('change');
            }
        }
    },
    methods: {
        numberFilter,
        onClick() {
            if (this.noEnough) {
                return;
            }
            this.$emit('input', this.item.id);
            this.$emit('click', this.item);
        },
        formatPoints(point) {
            return `${point} ${this.$t('pts', { needDouble: point != 1 ? 's' : '' })}`;
        }
    }
};
</script>

<style lang="scss" scoped>
.radio {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    box-sizing: border-box;

    &:last-child {
        margin-bottom: 0;
    }

    .radio--round {
        width: 24px;
        height: 24px;
        margin-left: 6px;
        display: flex;
        justify-content: center;
        align-items: center;
        border-radius: 50%;
        box-sizing: border-box;

        .image {
            width: 14px;
            height: 14px;
            margin: 0;
        }
    }

    .price-left {
        display: flex;
        flex-direction: column;
        flex: 1;

        .text-container {
            @include flex-start;

            .name {
                width: 100%;
                display: flex;
                align-items: center;

                .name-text {
                    width: fit-content;
                    // /* 这里是关键获取具体宽度，避免弹性盒子无限延长 */
                    word-break: break-all;
                    text-overflow: ellipsis;
                    display: -webkit-box;
                    -webkit-box-orient: vertical;
                    -webkit-line-clamp: 1;
                    /* 这里是超出几行省略 */
                    overflow: hidden;
                    margin-right: 5px;
                }

                .buyOneGetOne {
                    width: fit-content;
                    height: 20px;
                    margin: auto 0;
                    padding-right: 7px;
                    padding-left: 7px;
                    color: #f8e891;
                    background-image: url('@/assets/images/order/buyOneGoOne.svg');
                    background-repeat: no-repeat;
                    background-position: right center;
                    /* 靠右对齐 */
                    background-size: auto 100%;
                    /* 高度撑满，宽度按比例缩放 */
                    display: flex;
                    align-items: center;
                    border-radius: 4px;
                    font-size: 11px;
                    white-space: nowrap;
                }

                .esBuyOneGetOne {
                    width: fit-content;
                    height: 20px;
                    margin: auto 0;
                    padding-right: 7px;
                    padding-left: 7px;
                    color: #f8e891;
                    background-image: url('@/assets/images/order/buyOneGoOne.svg');
                    background-repeat: no-repeat;
                    background-position: center center;
                    background-size: cover;
                    background-origin: padding-box;
                    background-clip: padding-box;
                    /* 覆盖整个元素包括padding区域 */
                    display: flex;
                    align-items: center;
                    border-radius: 4px;
                    font-size: 11px;
                    box-sizing: border-box;
                }
            }

            .u-line-1 {
                font-size: 14px;
                font-weight: 400;
                color: #000;
                line-height: 20px;
            }
        }

        .label {
            flex: 1;
            font-size: 15px;
            font-weight: 400;
        }

        .price {
            font-size: 14px;
            color: #f55a56 !important;
            margin-top: 5px;
            display: flex;
            align-items: center;

            .price-img {
                width: 18px;
                height: 18px;
                margin-right: 5px;
            }

            .price-text {
                font-size: 14px;
                color: #ff52a1;
                font-weight: 500;
                white-space: nowrap;
            }
        }
    }
}

.radio-active {
    background-color: #7469f4;
    border: 0.5px solid #7469f4;
}

.points-not-enough {
    font-size: 12px;
    color: #999999;
    font-weight: 500;
}

.realPrice {
    font-size: 14px;
    color: #666666;
    margin-left: 5px;
    text-decoration: line-through;
}
</style>
