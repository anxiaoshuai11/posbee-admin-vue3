<template>
    <div class="old">
        <VeeForm ref="oldForm" as="div" :validation-schema="schema">
            <VeeField name="email" v-model="form.email" v-slot="{}">
                <MyInput :label="$t('emailAddress')" v-model="form.email" :disabled="true" :placeholder="$t('enterUsername')"></MyInput>
            </VeeField>
            <VeeField name="verCode" v-model="form.verCode" v-slot="{}" class="mt-32">
                <MyInput :label="$t('verificationCode')" mode="verCode" v-model="form.verCode" @clickVerCode="clickVerCode"></MyInput>
            </VeeField>
        </VeeForm>
        <LongButton style="margin-top: 32px" :text="$t('nextStep')" @click="submitFun"></LongButton>
    </div>
</template>

<script>
import { get_email_code } from '@/api/modules/common.js';
import { verify_old_email } from '@/api/modules/mine.js';
import { yup, toTypedSchema } from '@/utils/formValidation.js';
import { showLoadingToast, closeToast } from 'vant';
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
                    email: yup.string().required(this.$t('enterUsername')).email(this.$t('enterValidEmail')),
                    verCode: yup.string().required(this.$t('enterVerificationCode'))
                })
            )
        };
    },
    computed: {
        mId() { return useMainStore().mId },
        userInfo() { return useMainStore().userInfo }
    },
    created() {
        this.form.email = this.userInfo.email;
    },
    methods: {
        clickVerCode() {
            const { email } = this.form;
            this.getEmailCode(email);
        },
        async submitFun() {
            const { valid, errors } = await this.$refs.oldForm.validate();
            if (valid) {
                const { email, verCode } = this.form;
                const data = {
                    email,
                    verificationCode: verCode,
                    mid: this.mId
                };
                this.verifyOldEmail(data);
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
        async verifyOldEmail(data) {
            showLoadingToast({ message: this.$t('loading'), forbidClick: true, duration: 0 });
            const res = await verify_old_email(data).finally(() => {
                closeToast();
            });
            if (res.code === '200') {
                this.$emit('changeStatus', 4);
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
