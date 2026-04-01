<template>
    <div class="new">
        <VeeForm ref="newForm" as="div" :validation-schema="schema">
            <VeeField name="email" v-model="form.email" v-slot="{}">
                <MyInput :label="$t('email')" v-model="form.email" :placeholder="$t('enterEmail')"></MyInput>
            </VeeField>
            <VeeField name="verCode" v-model="form.verCode" v-slot="{}" class="mt-32">
                <MyInput :label="$t('verificationCode')" mode="verCode" v-model="form.verCode" @clickVerCode="clickVerCode"></MyInput>
            </VeeField>
        </VeeForm>
        <LongButton style="margin-top: 32px" :text="$t('bind')" @click="submitFun"></LongButton>
    </div>
</template>

<script>
import { get_email_code } from '@/api/modules/common.js';
import { update_new_email } from '@/api/modules/mine.js';
import { yup, toTypedSchema } from '@/utils/formValidation.js';
import { useMainStore } from '@/store'
export default {
    data() {
        return {
            form: {
                email: '',
                verCode: ''
            },
            schema: toTypedSchema(
                yup.object({
                    email: yup.string().required(this.$t('enterUsername')).email(this.$t('invalidEmailFormat')),
                    verCode: yup.string().required(this.$t('enterVerificationCode'))
                })
            )
        };
    },
    computed: {
        mId() { return useMainStore().mId },
        userInfo() { return useMainStore().userInfo }
    },
    methods: {
        setUserInfo(...args) { return useMainStore().setUserInfo(...args) },
        clickVerCode() {
            const { email } = this.form;
            this.getEmailCode(email);
        },
        async submitFun() {
            if (this.form.email === this.userInfo.email) {
                this.$toast(this.$t('newEmailCannotMatchOld'));
                return;
            }
            const { valid, errors } = await this.$refs.newForm.validate();
            if (valid) {
                const { email, verCode } = this.form;
                const data = {
                    newEmail: email,
                    newVerificationCode: verCode,
                    mid: this.mId
                };
                this.updateNewEmail(data);
            } else {
                this.$toast(Object.values(errors)[0]);
            }
        },
        async getEmailCode(email) {
            const res = await get_email_code(email);
            if (res.code === '200') {
                this.$toast(this.$t('codeSent'));
            }
        },
        async updateNewEmail(data) {
            const res = await update_new_email(data);
            if (res.code === '200') {
                // 更新vuex中的用户信息
                this.userInfo.email = data.newEmail;
                this.setUserInfo(this.userInfo);
                this.$toast(this.$t('updateSuccess'));
                setTimeout(() => {
                    // this.historyBack()
                    this.$router.back();
                }, 2000);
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
