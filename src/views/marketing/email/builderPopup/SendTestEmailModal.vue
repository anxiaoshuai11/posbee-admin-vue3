<template>
    <Modal v-model="visible" :title="$t('sendTestEmail')" :confirm-text="$t('send')" @confirm="sendEmailFun" @cancel="visible = false">
        <div class="pt-20 h-100">
            <b-form @submit.prevent>
                <validation-observer ref="emailForm" v-slot="{ invalid }">
                    <validation-provider v-slot="{ errors }" :name="$t('emailAddress')" vid="emailList" rules="required|emailListRule">
                        <b-form-group>
                            <template #label>
                                <span class="text-danger">*</span>
                                <span class="font-small-4">{{ $t('emailAddress') }}</span>
                            </template>
                            <b-form-input v-model.trim="testEmail" :placeholder="$t('enterEmailAddresses')"></b-form-input>
                            <small class="text-danger">{{ errors[0] }}</small>
                        </b-form-group>
                    </validation-provider>
                </validation-observer>
            </b-form>
        </div>
    </Modal>
</template>

<script>
import { extend } from 'vee-validate';
import i18n from '@/libs/i18n';

extend('emailListRule', {
    validate(value) {
        if (!value) return false;
        // 以逗号分隔，并去除多余空格
        const emails = value
            .split(',')
            .map((e) => e.trim())
            .filter((e) => e);
        if (emails.length > 3) {
            // 最多只能输入3个邮箱地址
            return i18n.t('maxThreeEmailAddresses');
        }
        // 邮箱格式验证
        const emailReg = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
        for (let email of emails) {
            if (!emailReg.test(email)) {
                return `${i18n.t('invalidFormat')}：${email}`;
            }
        }
        return true;
    },
    //请输入正确的邮箱地址，多个邮箱请用英文逗号分隔
    message: i18n.t('enterValidEmails')
});
export default {
    name: 'SendTestEmailModal',
    data() {
        return {
            visible: false,
            testEmail: ''
        };
    },
    watch: {
        visible(newVal) {
            if (!newVal) {
                this.testEmail = '';
            }
        }
    },
    methods: {
        sendEmailFun({ hideModal, showSubmitLoading }) {
            this.$refs.emailForm.validate().then((valid) => {
                if (valid) {
                    // 在这里调用接口发送邮件
                    this.$emit('confirm', { hideModal, showSubmitLoading, emails: this.testEmail });
                }
            });
        }
    }
};
</script>

<style scoped lang="scss"></style>
