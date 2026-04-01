<template>
    <div class="container" @click.stop>
        <div class="container-title">{{ label }}</div>
        <!-- 手机号 -->
        <div class="container--mobileWrp" v-if="mode === 'mobile'">
            <!-- <input :maxlength="10" v-model="mobile" :disabled="disabled" :placeholder="curPlaceholder" @input="$emit('input', mobile)">
                <div class="preFixContent" v-if="mobile.length > 0" #prefix>+1</div>
             -->
            <!-- <NewInput
                :required="true"
                v-model="mobile"
                type="phone"
                :maxlength="100"
                placeholderStyle="padding-left: 16px;font-size:13px"
                :placeholder="$t('inputPhoneNumber')"
                :formatter="formatter"
            ></NewInput> -->
            <!-- <phoneInput v-model="mobile" :maxlength="10" @input="$emit('input', mobile)" :placeholder="curPlaceholder" /> -->
            <Mobile
                ref="PMobileInput"
                v-model="mobile"
                :placeholder="curPlaceholder"
                :classStyle="{ width: '100%' }"
                :containerStyle="containerStyle"
                :inputStyle="inputStyle"
                :showBorder="false"
                @update:modelValue="emitValue"
            />
        </div>
        <!-- 价格 -->
        <div class="container--baseWrp" v-if="mode === 'price'">
            <input type="number" @input="emitValue(price)" v-model="price" :placeholder="curPlaceholder">
        </div>
        <!-- 纯数字  -->
        <div class="container--baseWrp" v-if="mode === 'number'">
            <input type="number" :maxlength="maxlength" @input="emitValue(number)" v-model="number" :placeholder="curPlaceholder">
        </div>
        <!-- 验证码 -->
        <div class="container--verCodeWrp" v-if="mode === 'verCode'">
            <input class="input" type="text" @input="emitValue(verCode)" v-model="verCode" :placeholder="curPlaceholder" maxlength="6">
            <a href="javascript:void(0);" class="codeBtn" role="button" @click="sendVerCodeFun">{{ $t(verCodeBtn) }}</a>
        </div>
        <!-- 密码 -->
        <div class="container--pswWrp" v-if="mode === 'password'">
            <!-- h5动态的type会有问题,官方目前不支持 -->
            <input type="text" @input="emitValue(password)" v-if="pswType === 'text'" v-model="password" :maxlength="maxlength" :placeholder="curPlaceholder">
            <input type="password" @input="emitValue(password)" v-if="pswType === 'password'" v-model="password" :maxlength="maxlength" :placeholder="curPlaceholder">
            <div class="container--pswWrp--eyeWrp" @click="togglePswFun">
                <img class="image" :src="pswImg" alt="password" />
            </div>
        </div>
        <!-- 用户名 -->
        <div class="container--baseWrp" v-if="mode === 'username'">
            <input type="text" :disabled="disabled" maxlength="40" @input="emitValue(baseText)" v-model="baseText" :placeholder="curPlaceholder">
        </div>
        <!-- 基础 -->
        <div class="container--baseWrp" v-if="mode === 'base'">
            <input type="text" :disabled="disabled" @input="emitValue(baseText)" v-model="baseText" :placeholder="curPlaceholder">
        </div>
    </div>
</template>

<script>
import phoneInput from '@/components/phoneInput/index.vue';
import NewInput from '@/components/newInput/index.vue';
import Mobile from './Mobile.vue';
import eyeFillImg from '@/assets/images/common/eye_fill1.png';
import eyeOffImg from '@/assets/images/common/eye_off3.png';
export default {
    components: {
        phoneInput,
        NewInput,
        Mobile
    },
    props: {
        disabled: {
            type: Boolean,
            default: false
        },
        placeholder: {
            type: String,
            default: ''
        },
        //标题
        label: {
            type: String,
            default: '标题'
        },
        //模式
        mode: {
            type: String,
            default: 'base'
        },
        maxlength: {
            type: Number,
            default: 500
        },

        value: {
            type: [String, Number],
            default: ''
        },
        modelValue: {
            type: [String, Number],
            default: ''
        }
    },
    emits: ['input', 'update:modelValue', 'clickVerCode'],
    data() {
        return {
            showPsw: false,
            verCodeBtn: 'sendVerificationCode',
            //倒计时
            countDown: 60,
            mobile: '',
            verCode: '',
            password: '',
            baseText: '',
            price: '',
            number: '',
            containerStyle: {
                border: 0,
                padding: 0
            },
            inputStyle: {
                fontSize: '14px'
            }
        };
    },
    computed: {
        pswType() {
            return this.showPsw ? 'text' : 'password';
        },
        pswImg() {
            return this.showPsw ? eyeFillImg : eyeOffImg;
        },
        curPlaceholder() {
            if (this.placeholder) {
                return this.placeholder;
            }
            if (this.mode === 'mobile') {
                return this.$t('inputPhoneNumber');
            }
            if (this.mode === 'password') {
                return this.$t('enterPassword');
            }
            if (this.mode === 'verCode') {
                return this.$t('enterVerificationCode');
            }
            if (this.mode === 'price') {
                return this.$t('enterAmount');
            }
            return this.$t('inputContent');
        },
        internalValue() {
            return this.modelValue !== '' ? this.modelValue : this.value;
        }
    },
    watch: {
        internalValue: {
            handler(newVal) {
                const { mode } = this;
                if (mode === 'mobile') {
                    this.mobile = newVal;
                } else if (mode === 'password') {
                    this.password = newVal;
                } else if (mode === 'verCode') {
                    this.verCode = newVal;
                } else if (mode === 'price') {
                    this.price = newVal;
                } else if (mode === 'number') {
                    this.number = newVal;
                } else {
                    this.baseText = newVal;
                }
            },
            immediate: true
        }
    },
    methods: {
        togglePswFun() {
            this.showPsw = !this.showPsw;
        },
        sendVerCodeFun() {
            if (this.countDown !== 60) {
                return;
            }
            setTimeout(() => {
                clearInterval(this.countTimeOut);
                this.countDown -= 1;
                this.setCountDownText();
                this.$emit('clickVerCode');
                this.countTimeOut = setInterval(() => {
                    this.countDown -= 1;
                    if (this.countDown <= 0) {
                        clearInterval(this.countTimeOut);
                        this.verCodeBtn = 'sendVerificationCode';
                        this.countDown = 60;

                        return;
                    }
                    this.setCountDownText();
                }, 1000);
            }, 300);
        },
        setCountDownText() {
            this.verCodeBtn = `${this.countDown}s`;
        },
        emitValue(val) {
            this.$emit('input', val);
            this.$emit('update:modelValue', val);
        },
        formatter(newValue) {
            let formatValue = '';
            console.log('newValue', newValue);
            if (newValue > 0) {
                let formattedNumber = '';
                if (newValue.length <= 3) {
                    formattedNumber = `(${newValue}`;
                } else if (newValue.length <= 6) {
                    formattedNumber = `(${newValue.slice(0, 3)}) ${newValue.slice(3)}`;
                } else {
                    formattedNumber = `(${newValue.slice(0, 3)}) ${newValue.slice(3, 6)}-${newValue.slice(6, 10)}`;
                }

                // 如果当前值不包含前缀，添加前缀
                if (!newValue.startsWith('+1')) {
                    return `+1 ${formattedNumber}`;
                } else {
                    // 如果已经有前缀，只更新数字部分
                    const prefix = '+1 ';
                    return prefix + formattedNumber;
                }
            } else {
                return '';
            }
        }
    }
};
</script>

<style lang="scss" scoped>
.container {
    width: 100%;

    border: 1px solid #cccccc;
    border-radius: 15px;
    height: 80px;
    box-sizing: border-box;
    padding: 10px 15px 15px 15px;
    display: flex;
    flex-direction: column;
    justify-content: center;

    :deep(.uni-input-input) {
        font-size: 14px;
        color: #333333;
        line-height: 20px;
    }

    &-title {
        width: 100%;
        color: #666666;
        font-weight: 400;
        font-size: 14px;
        margin-bottom: 15px;
    }

    &--mobileWrp {
        width: 100%;
        @include flex-start;
        font-size: 14px;

        .mobileArea {
            width: 32px;
            border-right: 1px solid #cccccc;
            line-height: 20px;
            font-weight: 400;
        }
    }

    &--verCodeWrp {
        width: 100%;
        @include flex-start;
        font-size: 14px;

        .codeBtn {
            width: 70px;
            font-size: 14px;
            font-weight: 400;
            color: #7469f4;
            line-height: 20px;
            white-space: nowrap;
            padding-left: 10px;
            text-align: right;
        }
    }

    &--pswWrp {
        width: 100%;
        @include flex-start;
        position: relative;

        input {
            width: 100%;
            border: none;
            outline: none;
            font-size: 14px;
            color: #333333;
            background: transparent;
            padding-right: 28px;
            box-sizing: border-box;
        }

        &--eyeWrp {
            position: absolute;
            right: 0;
            top: 50%;
            transform: translateY(-50%);
            display: flex;
            align-items: center;

            .image {
                width: 20px;
                height: 20px;
            }
        }
    }

    &--baseWrp {
        width: 100%;
        @include flex-start;

        input {
            width: 100%;
            border: none;
            outline: none;
            font-size: 14px;
            color: #333333;
            background: transparent;
        }
    }

    &--mobileWrp {
        :deep(.mobile-input .input) {
            width: 100%;
            border: none;
            outline: none;
            font-size: 14px;
            color: #333333;
            background: transparent;
        }
    }

    input::placeholder {
        color: rgb(170, 168, 168);
        font-size: 14px;
    }
}

:deep(.input-placeholder) {
    color: rgb(170, 168, 168) !important;
    font-size: 14px;
}

//重置uview的input样式
:deep(.u-input) {
    padding: 0 !important;
    border-radius: 0;
    border: none;
    border: 0;
    height: auto !important;
}

.preFixContent {
    color: #333333;
}
</style>
