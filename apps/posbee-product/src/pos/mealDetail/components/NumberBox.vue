<template>
    <div class="numberBox">
        <div class="numberBox--subtractionWrp" v-if="number !== 0" :class="disabledSubtraction" @click="subtractionFun">
            <div class="icon"></div>
        </div>
        <div class="numberBox-value" v-if="number !== 0">{{ number }}</div>
        <div class="numberBox--additionWrp" @click="additionFun">
            <div class="horizontal" :class="disabledAddClss"></div>
            <div class="vertical" :class="disabledAddClss"></div>
        </div>
    </div>
</template>

<script>import { useMerchaStore } from '@/store/mercha'

export default {
    props: {
        // disabled: {
        // 	type: Boolean,
        // 	default: false
        // },
        //初始的值
        initNum: {
            type: [Number, String],
            default: 1
        },
        //设置限制的最小值
        min: {
            type: [Number, String],
            default: 0
        },
        //设置限制的最大值
        max: {
            type: [Number, String],
            default: Infinity
        },
        // 控制是否禁用增加
        forbidAdd: {
            type: Boolean,
            defaults: false
        },
        // 控制是否禁用减少
        forbidDel: {
            type: Boolean,
            defaults: false
        },
        disabled: {
            type: Boolean,
            default: false
        }
    },
    data() {
        return {
            number: 0,
            show: false
        };
    },
    computed: {
        previewUrlParams() { return useMerchaStore().previewUrlParams },
        disabledAddClss() {
            if (this.number >= this.max || this.forbidAdd || this.previewUrlParams.menuPreview || this.disabled) {
                return 'disabled-add';
            }
            return '';
        },
        disabledSubtraction() {
            if ((this.min && this.number <= this.min) || this.forbidDel || this.previewUrlParams.menuPreview || this.disabled) {
                return 'disabled-subtraction';
            }
            return '';
        }
    },
    watch: {
        initNum: {
            handler(newVal) {
                const number = Number.isNaN(Number(newVal)) ? 0 : Number(newVal);
                this.number = number;
            },
            deep: true,
            immediate: true
        }
    },
    methods: {
        additionFun() {
            if (this.forbidAdd || this.disabled) {
                this.$emit('addClick', this.number);
                return;
            }
            // if(this.maxNum && this.number >= this.maxNum) {
            // 	return
            // }
            if (this.number + 1 > this.max) {
                return;
            }
            if (this.previewUrlParams.menuPreview) {
                return;
            }
            this.number += 1;
            this.$emit('update:initNum', this.number);
            this.$emit('addClick', this.number);
        },
        subtractionFun() {
            if (this.forbidDel || this.disabled) {
                return;
            }
            if (this.number - 1 < this.min) {
                return;
            }
            if (this.previewUrlParams.menuPreview) {
                return;
            }
            this.number -= 1;
            this.$emit('update:initNum', this.number);
            this.$emit('minusClick', this.number);
        }
    }
};
</script>

<style lang="scss" scoped>
.numberBox {
    width: 116px;

    display: flex;
    align-items: center;
    justify-content: flex-end;
    background-color: #ffffff;
    height: 54px;
    padding: 4px 10px;
    border-radius: 40px;
    box-shadow: 0px 1px 5px 0px rgba(0, 0, 0, 0.1);
    &--subtractionWrp {
        width: 24px;
        height: 24px;

        display: flex;
        justify-content: center;
        align-items: center;
        border-radius: 50%;
        box-sizing: border-box;
        .icon {
            width: 11px;
            height: 2px;
            border-radius: 2px;
            background-color: #7469f4;
        }
    }

    .disabled-subtraction {
        .icon {
            background-color: #cccccc;
        }
    }

    &-value {
        width: 38.5px;
        text-align: center;
        color: #333333;
        font-size: 18px;
        font-weight: bold;
    }

    &--additionWrp {
        width: 24px;
        height: 24px;

        display: flex;
        justify-content: center;
        align-items: center;
        border-radius: 50%;
        position: relative;

        .horizontal {
            width: 11px;
            height: 2px;
            background-color: rgba(116, 105, 244, 1);
            border-radius: 2px;
        }

        .vertical {
            width: 2px;
            height: 11px;
            background-color: rgba(116, 105, 244, 1);
            position: absolute;
            left: 50%;
            top: 50%;
            transform: translate(-50%, -50%);
            border-radius: 2px;
        }
    }
}

.disabled-add {
    background-color: #cccccc !important;
}
</style>
