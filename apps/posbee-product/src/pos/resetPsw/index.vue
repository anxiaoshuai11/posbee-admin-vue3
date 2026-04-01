<template>
    <div class="reset">
        <NavBar :title="$t('resetPassword')"></NavBar>
        <div class="content" role="form">
            <VeeForm ref="resetForm" as="div" :validation-schema="schema">
                <VeeField name="mobile" v-model="form.mobile" v-slot="{}">
                    <MyInput class="" :label="$t('phoneNumber')" mode="mobile" v-model="form.mobile"></MyInput>
                </VeeField>
                <VeeField name="ver" v-model="form.ver" v-slot="{}">
                    <MyInput class="mt-32" :label="$t('verificationCode')" mode="verCode" v-model="form.ver" @clickVerCode="clickVerCode"></MyInput>
                </VeeField>
                <VeeField name="password" v-model="form.password" v-slot="{}">
                    <MyInput class="mt-32" :label="$t('password')" mode="password" v-model="form.password"></MyInput>
                </VeeField>
                <VeeField name="confirmPassword" v-model="form.confirmPassword" v-slot="{}">
                    <MyInput class="mt-32" :label="$t('confirmPassword')" mode="password" v-model="form.confirmPassword"></MyInput>
                </VeeField>
            </VeeForm>
            <div class="content--pswRemark">{{ $t('passwordRequirement') }}</div>
            <button type="button" class="content--resetBtn" @click="clickReset" role="button">{{ $t('resetPassword') }}</button>
        </div>
    </div>
</template>

<script>
import { get_mobile_code } from '@/api/modules/common.js';
import { forget_password } from '@/api/modules/resetPsw.js';
import md5 from 'js-md5';
import { yup, toTypedSchema, passwordField, PASSWORD_REGEX } from '@/utils/formValidation.js';
export default {
    data() {
        return {
            form: {
                mobile: '',
                ver: '',
                password: '',
                confirmPassword: ''
            }
        };
    },
    computed: {
        schema() {
            return toTypedSchema(
                yup.object({
                    mobile: yup.string().required(this.$t('enterPhoneNumber')),
                    ver: yup.string().required(this.$t('enterVerificationCode')),
                    password: passwordField(this.$t('enterPassword'), this.$t('passwordRuleViolation')),
                    confirmPassword: yup
                        .string()
                        .required(this.$t('enterPassword'))
                        .matches(PASSWORD_REGEX, this.$t('passwordRuleViolation'))
                        .oneOf([yup.ref('password')], this.$t('passwordsDoNotMatch'))
                })
            );
        }
    },
    methods: {
        clickVerCode() {
            const { mobile } = this.form;
            this.getCode(mobile);
        },
        async clickReset() {
            this.$gtagFun('type_ResetPwd');
            const { valid, errors } = await this.$refs.resetForm.validate();
            if (!valid) {
                this.$toast(Object.values(errors)[0]);
                return;
            }
            const { mobile, ver, password } = this.form;
            const data = {
                mobile,
                ver,
                password: md5(password)
            };
            this.forgetPassword(data);
        },
        async forgetPassword(data) {
            const res = await forget_password(data);
            if (res.code === '200') {
                this.$toast(this.$t('passwordresetSuccess'));
                setTimeout(() => {
                    // this.historyBack()
                    this.$router.back();
                }, 1500);
            }
        },
        async getCode(mobile) {
            await get_mobile_code(mobile);
        }
    }
};
</script>

<style lang="scss" scoped>
.reset {
    width: 100%;
    padding: 16px 16px 57.5px 16px;
    box-sizing: border-box;
    min-height: 100vh;
    .content {
        width: inherit;

        &--pswRemark {
            font-size: 13px;
            font-weight: 400;
            color: #999999;
            margin-top: 8px;
        }

        &--resetBtn {
            width: 100%;
            height: 56px;
            border-radius: 28px;
            background-color: #7469f4;
            color: #ffffff;
            font-size: 18px;
            margin-top: 32px;
            font-weight: bold;
        }
    }
}

.mt-32 {
    margin-top: 16px;
}
</style>
