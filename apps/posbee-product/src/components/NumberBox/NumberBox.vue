<template>
    <div class="numberBox">
        <div class="numberBox--subtractionWrp" v-if="number !== 0" :class="disabledSubtraction" @click.stop="subtractionFun">
            <div class="icon"></div>
        </div>
        <div class="numberBox-value" v-if="number !== 0">{{ number }}</div>
        <div class="numberBox--additionWrp" :class="disabledAddClss" @click.stop="additionFun">
            <div class="horizontal"></div>
            <div class="vertical"></div>
        </div>
    </div>
</template>

<script>
import { useMearchaStore } from '@/store';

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
        // 控制是否禁用
        forbid: {
            type: Boolean,
            defaults: false
        }
    },
    data() {
        return {
            number: 0,
            show: false
        };
    },
    computed: {
        previewUrlParams() { return useMearchaStore().previewUrlParams; },
        disabledAddClss() {
            if (this.number >= this.max || this.forbidAdd || this.previewUrlParams.menuPreview) {
                return 'disabled-add';
            }
            return '';
        },
        disabledSubtraction() {
            if ((this.min && this.number <= this.min) || this.forbidDel || this.previewUrlParams.menuPreview) {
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
            if (this.forbidAdd || this.forbid) {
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
            this.$emit('click');
            this.$emit('update:initNum', this.number);
            this.$emit('addClick', this.number);
        },
        subtractionFun() {
            if (this.forbidDel || this.forbid) {
                return;
            }
            if (this.number - 1 < this.min) {
                return;
            }
            if (this.previewUrlParams.menuPreview) {
                return;
            }
            this.number -= 1;
            this.$emit('click');
            this.$emit('update:initNum', this.number);
            this.$emit('minusClick', this.number);
        }
    }
};
</script>

<style lang="scss" scoped>
.numberBox {
    height: 24px;
    display: flex;
    align-items: center;
    justify-content: flex-end;

    &--subtractionWrp {
        width: 24px;
        height: 24px;
        border: 2px solid #7469f4;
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
        border: 1px solid #cccccc;

        .icon {
            background-color: #cccccc;
        }
    }

    &-value {
        width: 39px;
        text-align: center;
        color: #333333;
        font-size: 14px;
        font-weight: bold;
    }

    &--additionWrp {
        width: 24px;
        height: 24px;
        background-color: #7469f4;
        display: flex;
        justify-content: center;
        align-items: center;
        border-radius: 50%;
        position: relative;

        .horizontal {
            width: 11px;
            height: 2px;
            background-color: #ffffff;
            border-radius: 2px;
        }

        .vertical {
            width: 2px;
            height: 11px;
            background-color: #ffffff;
            position: absolute;
            left: 50%;
            top: 50%;
            transform: translate(-50%, -50%);
            border-radius: 2px;
        }
    }
}

.disabled-add {
    background-color: #cdcdcd;
}
</style>
