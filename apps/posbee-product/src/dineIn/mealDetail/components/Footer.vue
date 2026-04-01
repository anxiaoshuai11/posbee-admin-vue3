<template>
    <div class="footer">
        <NumberBox class="numbBox" ref="NumberBox" :min="1" v-bind="$attrs"></NumberBox>
        <div class="footer--container">
            <div class="footer--container--box">
                <button class="footer-addBtn" :disabled="disabled" @click="clickAddCartd">
                    <a href="javascript:void(0);" aria-label="button" class="text">
                        {{ isUpdate ? $t('updateCart') : $t('addToCart') }}
                    </a>
                    <div class="point">·</div>
                    <div class="footer-priceWrp">
                        <div class="footer-priceWrp-price">${{ numberFilter(price, '00') }}</div>
                    </div>
                </button>
            </div>
        </div>
    </div>
</template>

<script>
import { numberFilter } from '@/utils/filter';
import NumberBox from './NumberBox.vue';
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
        }
    },
    methods: {
        numberFilter,
        clickAddCartd() {
            this.$emit('clickAddCartd');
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
        top: -60px;
        left: 50%;
        transform: translate(-50%, 0);
        z-index: 99;
    }
    &--container {
        height: 71px;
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
        padding: 12px 17px;
        font-size: 12px;
        color: #333;
        box-sizing: border-box;
        background: #e6e2fd;
    }

    &-addBtn {
        flex: 1;
        height: 50px;

        background-color: #7469f4;
        @include flex;
        border-radius: 28px;
        display: flex;
        justify-content: center;
        border: none;
        cursor: pointer;
        .text {
            color: #ffffff;
            font-weight: 600;
            font-size: 18px;
        }
        .point {
            font-size: 18px;
            color: #ffffff;
            margin: 0 7px;
        }
    }

    &-priceWrp {
        &-price {
            color: #ffffff;
            font-size: 18px;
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
    overflow: hidden;
    text-overflow: ellipsis;
    width: 100%;
    display: block;
}
</style>
