<template>
    <div class="bind">
        <VeeForm ref="bindForm" as="div" :validation-schema="schema">
            <VeeField name="email" v-model="form.email" v-slot="{}">
                <MyInput :label="$t('email')" v-model="form.email" :placeholder="$t('enterEmail')"></MyInput>
            </VeeField>
            <VeeField name="verificationCode" v-model="form.verificationCode" v-slot="{}" class="mt-32">
                <MyInput :label="$t('verificationCode')" mode="verCode" v-model="form.verificationCode" @clickVerCode="getEmailCode"></MyInput>
            </VeeField>
        </VeeForm>
        <LongButton style="margin-top: 32px" :text="$t('bind')" @click="bindFun"></LongButton>
    </div>
</template>

<script>
import { get_email_code } from '@/api/modules/common.js';
import { userUpdateDetail, userEmailBind } from '@/api/modules/mine.js';
import { yup, toTypedSchema } from '@/utils/formValidation.js';
import { useMainStore } from '@/store'
export default {
    data() {
        return {
            form: {
                email: '',
                verificationCode: ''
            },
            schema: toTypedSchema(
                yup.object({
                    email: yup.string().required(this.$t('enterEmail')).email(this.$t('invalidEmailFormat')),
                    verificationCode: yup.string().required(this.$t('enterVerificationCode'))
                })
            )
        };
    },
    computed: {
        userInfo() { return useMainStore().userInfo },
        merchantInfo() { return useMainStore().merchantInfo }
    },
    methods: {
        setUserInfo(...args) { return useMainStore().setUserInfo(...args) },
        async bindFun() {
            const { valid, errors } = await this.$refs.bindForm.validate();
            if (valid) {
                this.emailBind();
            } else {
                this.$toast(Object.values(errors)[0]);
            }
        },
        /** 获取验证码 */
        async getEmailCode(email) {
            const res = await get_email_code(this.form.email);
            if (res.code === '200') {
                this.$toast(this.$t('codeSent'));
            }
        },
        /** 修改用户信息 */
        async updateUserInfo() {
            try {
                const data = {
                    email: this.form.email,
                    merchantId: this.merchantInfo.merchantId,
                    userId: this.userInfo.id
                };
                await userUpdateDetail(data);
            } catch (e) {
                //TODO handle the exception
            }
        },
        // 绑定邮箱
        async emailBind() {
            try {
                const res = await userEmailBind(this.form);
                if (res.code == 200) {
                    this.userInfo.email = this.form.email;
                    this.setUserInfo(this.userInfo);
                    this.updateUserInfo();
                    this.$toast(this.$t('bindingSuccessful'));
                    // this.historyBack();
                    this.$router.back();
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
