<template>
    <!-- 规格 -->
    <div class="radio" @click="$emit('click')">
        <div class="radio--round" :class="active ? 'radio-active' : ''">
            <img class="image" src="../../../assets/images/common/icon_check.png" v-show="active" alt="check icon" />
        </div>
        <span class="radio-text label">{{ label }}</span>
        <span class="radio-text price">${{ numberFilter(price, '00') }}</span>
    </div>
</template>

<script>
import { numberFilter } from '@/utils/filter';
export default {
    props: {
        active: {
            type: Boolean,
            default: false
        },
        label: {
            type: String,
            default: ''
        },
        price: {
            type: [String, Number],
            default: ''
        }
    },
    methods: {
        numberFilter
    }
};
</script>

<style lang="scss" scoped>
.radio {
    width: 100%;
    height: 46px;
    display: flex;
    align-items: center;

    &--round {
        width: 22px;
        height: 22px;
        display: flex;
        justify-content: center;
        align-items: center;
        border-radius: 50%;

        .image {
            width: 16px;
            height: 16px;
            margin: 0;
        }
    }

    &-text {
        font-size: 14px;
        color: #333333;
        line-height: 19px;
    }

    .label {
        font-weight: bold;
        margin-left: 8px;
    }

    .price {
        margin-left: auto;
        margin-right: 0;
    }
}

.radio-active {
    background-color: #ff3a3a;
    border: 1px solid #ff3a3a;
}
</style>
