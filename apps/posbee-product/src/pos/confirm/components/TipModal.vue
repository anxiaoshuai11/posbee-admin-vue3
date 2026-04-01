<template>
    <Modal :value="visible" @input="visible = $event" :title="$t('tip')" :cancelBtn="cancelBtn" :confirmBtn="confirmBtn">
        <!-- Vue 3 须用 #content，不能用 slot="content"，否则具名插槽内容不会渲染到 Modal 里 -->
        <template #content>
            <div class="wrapper">
                <!-- <MyInput label="选择其他金额" mode="number" v-model="price"></MyInput> -->
                <div class="container" @click.stop>
                    <div class="container-title">{{ $t('enterAmount') }}</div>
                    <div class="container--baseWrp">
                        <input class="tip-input" type="text" :value="price" @input="numberInput" :placeholder="$t('enterAmount')" />
                    </div>
                </div>
            </div>
        </template>
    </Modal>
</template>

<script>
export default {
    props: {
        defaultPrice: {
            type: Number,
            default: 0
        }
    },
    data() {
        return {
            visible: false,
            cancelBtn: {
                text: this.$t('cancel'),
                callback: this.cancelBtnFun
            },
            confirmBtn: {
                text: this.$t('confirm'),
                callback: this.confirmBtnFun
            },
            price: ''
        };
    },
    watch: {
        visible(newVal) {
            if (newVal && this.defaultPrice) {
                this.price = this.defaultPrice;
            }
        }
    },
    methods: {
        cancelBtnFun() {
            this.visible = false;
            this.$emit('cancel');
        },
        confirmBtnFun() {
            let num = this.price * 100;
            this.$emit('confirm', parseFloat(num.toFixed(2)));
            this.visible = false;
        },
        numberInput(e) {
            const value = typeof e === 'string' ? e : e?.target?.value || '';
            this.$nextTick(() => {
                this.price = value.replace(/^(-)*(\d+)\.(\d\d).*$/, '$1$2.$3').replace(/[^\d.]/g, '');
                // 限制只能输入一个小数点
                let parts = this.price.split('.');
                if (parts.length > 2) {
                    // 如果有多个小数点，只保留第一个小数点
                    this.price = parts[0] + '.' + parts.slice(1).join('');
                }
            });
        }
    }
};
</script>

<style lang="scss" scoped>
.wrapper {
    width: 100%;
    height: inherit;
    padding: 40px 16px;
    box-sizing: border-box;
}

.container {
    width: 100%;
    height: 57px;
    border: 0.5px solid #cccccc;
    border-radius: 4px;
    padding: 0 16px;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    justify-content: center;

    &-title {
        width: 100%;
        color: #333333;
        font-weight: bold;
        font-size: 12px;
        line-height: 17px;
        margin-bottom: 4px;
    }

    &--baseWrp {
        width: 100%;
        @include flex-start;
    }
}

.tip-input {
    width: 100%;
    font-size: 14px;
    color: #333333;
    line-height: 20px;
    background: transparent;
}

.tip-input::placeholder {
    color: #b3b3b3;
    font-size: 14px;
}
</style>
