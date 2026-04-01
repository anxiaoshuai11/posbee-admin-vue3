<template>
    <div class="mobile">
        <VeeForm ref="mobileForm" as="div" :validation-schema="schema">
            <VeeField name="mobile" v-model="form.mobile" v-slot="{}">
                <MyInput :label="$t('phoneNumber')" mode="mobile" v-model="form.mobile" :disabled="true" :placeholder="$t('enterUsername')"></MyInput>
            </VeeField>
            <VeeField name="verifyCode" v-model="form.verifyCode" v-slot="{}" class="mt-32">
                <MyInput :label="$t('verificationCode')" mode="verCode" v-model="form.verifyCode" @clickVerCode="clickVerCode"></MyInput>
            </VeeField>
        </VeeForm>
        <LongButton style="margin-top: 32px" :text="$t('verify')" @click="submitFun"></LongButton>
    </div>
</template>

<script>
import { get_mobile_code, commonCheckoutVer } from '@/api/modules/common.js';
import { yup, toTypedSchema } from '@/utils/formValidation.js';
import { useMainStore } from '@/store'
export default {
    data() {
        return {
            form: {
                mobile: '',
                verifyCode: ''
            },
            schema: toTypedSchema(
                yup.object({
                    mobile: yup.string().required(this.$t('enterPhoneNumber')),
                    verifyCode: yup.string().required(this.$t('enterVerificationCode'))
                })
            )
        };
    },
    computed: {
        userInfo() { return useMainStore().userInfo }
    },
    created() {
        this.form.mobile = this.userInfo.mobile;
    },
    methods: {
        async submitFun() {
            const { valid, errors } = await this.$refs.mobileForm.validate();
            if (valid) {
                this.verify();
            } else {
                this.$toast(Object.values(errors)[0]);
            }
        },
        /** 点击发送验证码 */
        async clickVerCode() {
            try {
                await get_mobile_code(this.userInfo.mobile);
                this.$toast(this.$t('codeSent'));
            } catch (e) {
                //TODO handle the exception
                console.log('发送验证码失败');
            }
        },
        async verify() {
            try {
                const res = await commonCheckoutVer(this.form);
                if (res.code == 200) {
                    this.$toast(this.$t('verificationSuccessful'));
                    this.$emit('changeStatus', 2);
                }
            } catch (e) {
                //TODO handle the exception
            }
        }
    }
};
</script>

<style lang="scss" scoped>
.mt-32 {
    margin-top: 16px;
}
</style>
