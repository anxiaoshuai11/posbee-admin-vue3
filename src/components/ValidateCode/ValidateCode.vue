<template>
    <!--验证码-->
    <b-form-group :label="$t('verificationCode')">
        <validation-provider #default="{ errors }" :name="$t('verificationCode')" vid="validateCode" rules="required">
            <b-input-group class="input-group-merge" :class="errors.length > 0 ? 'is-invalid' : null">
                <b-form-input
                    v-model="validateCode"
                    :state="errors.length > 0 ? false : null"
                    class="form-control-merge"
                    name="validate-code"
                    @change="inputChange"
                    :placeholder="$t('verificationCode')"
                />
                <b-input-group-append>
                    <b-button style="min-width: 8.5rem" variant="primary" :disabled="btnDisabled" @click="sendFun" class="ws-noWrp">
                        {{ codeBtnText }}
                    </b-button>
                </b-input-group-append>
            </b-input-group>
            <small class="text-danger">{{ errors[0] }}</small>
        </validation-provider>
    </b-form-group>
</template>

<script>
export default {
    props: {
        defaultDisabled: {
            type: Boolean,
            default: false
        },
        value: {
            type: String,
            default: ''
        }
    },
    data() {
        return {
            validateCode: '',
            codeBtnText: this.$t('getVerCode'),
            countDown: 60,
            btnDisabled: false
        };
    },
    watch: {
        value(newVal, oldVal) {
            if (newVal === oldVal) {
                return;
            }
            this.validateCode = newVal;
        },
        defaultDisabled(newVal) {
            this.btnDisabled = newVal;
        }
    },
    beforeDestroy() {
        clearInterval(this.countDownInterval);
    },
    methods: {
        inputChange(val) {
            this.$emit('input', val);
        },
        sendFun() {
            if (this.btnDisabled) {
                return;
            }
            this.btnDisabled = true;
            clearInterval(this.countDownInterval);
            this.countDown -= 1;
            this.codeBtnText = `${this.countDown} S`;
            this.countDownInterval = setInterval(() => {
                if (this.countDown <= 0) {
                    clearInterval(this.countDownInterval);
                    // 获取验证码
                    this.codeBtnText = this.$t('getVerCode');
                    this.btnDisabled = false;
                    this.countDown = 60;
                    return;
                }
                this.countDown -= 1;
                this.codeBtnText = `${this.countDown} S`;
            }, 1000);
            this.$emit('click');
        }
    }
};
</script>

<style></style>
