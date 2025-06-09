<template>
    <div class="ipt">
        <span>{{ $t('inMax') }}:</span>
        <b-input-group append="$" class="input-group-merge" :class="{ 'is-invalid': isError }">
            <b-form-input
                type="number"
                @focus="isError = false"
                :disabled="disabled"
                :placeholder="$t('enterNumbers')"
                :class="{ bInput: isError }"
                v-model="price"
                @change="inputChangeFun"
                onkeyup="value = value.replace(/[^\d.]/g, '')"
            />
        </b-input-group>
        <span class="off">off</span>
    </div>
</template>

<script>
export default {
    name: 'PriceInput',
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
            price: '',
            isError: false
        };
    },
    watch: {
        inputVal: {
            handler(newVal) {
                this.price = newVal;
            },
            immediate: true
        }
    },
    methods: {
        inputChangeFun(val) {
            //可输入固定金额，1-10w，不支持小数点，默认为空，必填。
            if (this.price > 100000) {
                this.price = 100000;
            } else if (this.price < 1) {
                this.price = '';
            } else {
                this.price = val;
            }
            this.$emit('update:inputVal', this.price);
            this.$emit('change', this.price);
        },
        checkInputValueError() {
            this.isError = this.price < 1 || this.price > 100000 || !this.price;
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
