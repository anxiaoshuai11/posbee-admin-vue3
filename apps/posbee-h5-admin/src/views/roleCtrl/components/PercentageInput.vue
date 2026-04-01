<template>
    <div class="ipt">
        <span>{{ $t('inMax') }}:</span>
        <b-input-group append="%" class="input-group-merge" :class="{ 'is-invalid': isError }">
            <b-form-input @focus="isError = false" :disabled="disabled" :placeholder="$t('enterNumbers')" :class="{ bInput: isError }" v-model="percentage" @change="inputChangeFun" />
        </b-input-group>
        <span class="off">off</span>
    </div>
</template>

<script>
export default {
    name: 'PercentageInput',
    props: {
        inputVal: {
            type: [Number, String],
            default: 0
        },
        disabled: {
            type: Boolean,
            default: false
        }
    },
    data() {
        return {
            percentage: '',
            isError: false
        };
    },
    watch: {
        inputVal: {
            handler(newVal) {
                this.percentage = newVal;
            },
            immediate: true
        }
    },
    methods: {
        inputChangeFun(val) {
            if (Number(val) > 100) {
                this.percentage = 100;
            } else if (!/^(100|([1-9]\d{0,1}))$/.test(this.percentage)) {
                // 如果输入的值不是非负整数，清空输入框
                this.percentage = '';
            } else {
                this.percentage = val;
            }
            this.$emit('update:inputVal', this.percentage);
            this.$emit('change', this.percentage);
        },
        checkInputValueError() {
            this.isError = !/^(100|([1-9]\d{0,1}))$/.test(this.percentage) || !this.percentage;
            return this.isError;
        }
    }
};
</script>

<style scoped lang="scss">
.ipt {
    display: flex;
    margin: 5px 0 5px -26px;
    padding-right: 10px;
    span {
        min-width: 40px;
        line-height: 35px;
    }
    .off {
        margin-left: 5px;
        min-width: 30px;
    }
}
.append {
    margin-left: 5px;
    line-height: 30px;
}
.bInput {
    border: 1px solid #ff6b6b;
}

.bInput::placeholder {
    color: #ff6b6b;
}
</style>
