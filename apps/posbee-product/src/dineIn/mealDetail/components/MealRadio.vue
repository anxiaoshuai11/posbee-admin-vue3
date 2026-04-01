<template>
    <!-- 规格 -->
    <a href="javascript:void(0);" class="radio" role="button" @click="onClick">
        <div class="price-left">
            <div class="label text-container">
                <div class="text u-line-1">{{ $t(item.name) }}</div>
                <!--   规格状态   -->
                <StockTag v-if="isShowTag" style="margin-left: 8px" :text="repertoryText"></StockTag>
            </div>
            <span class="price">${{ numberFilter(item.price, '00') }}</span>
        </div>

        <div class="radio--round" :class="active ? 'radio-active' : ''">
            <img class="image" src="@/assets/images/common/icon_check.svg" v-show="active" alt="check icon" />
        </div>
    </a>
</template>

<script>
import { numberFilter } from '@/utils/filter';
import StockTag from '@/components/StockTag/StockTag.vue';
export default {
    components: {
        StockTag
    },
    props: {
        item: {
            type: Object,
            default: () => {
                return {};
            }
        },
        value: {
            type: [Number, String],
            default: 0
        }
    },
    data() {
        return {
            selectId: 0
        };
    },
    computed: {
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
            this.$emit('input', this.item.id);
            this.$emit('click', this.item);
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
            .text {
                width: fit-content;
                word-break: break-all;
                text-overflow: ellipsis;
                display: -webkit-box;
                -webkit-box-orient: vertical;
                -webkit-line-clamp: 1;
                overflow: hidden;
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
        }
    }
}

.radio-active {
    background-color: #7469f4;
    border: 1px solid #7469f4;
}
</style>
