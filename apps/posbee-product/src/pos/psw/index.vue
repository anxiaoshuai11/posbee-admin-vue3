<template>
    <div class="psw">
        <NavBar :title="$t('setPassword')"></NavBar>
        <div class="content" role="form">
            <VeeForm ref="pswForm" as="div" class="psw-form" :validation-schema="schema">
                <VeeField v-if="!isNewUser" name="oldPsw" v-model="form.oldPsw" v-slot="{ errorMessage }">
                    <div class="psw-field">
                        <MyInput :label="$t('oldPassword')" mode="password" v-model="form.oldPsw" :maxlength="50"></MyInput>
                        <p v-if="errorMessage" class="form-field__error">{{ errorMessage }}</p>
                    </div>
                </VeeField>
                <VeeField name="newPsw" v-model="form.newPsw" v-slot="{ errorMessage }">
                    <div class="psw-field psw-field--spaced">
                        <MyInput :label="$t('newPassword')" mode="password" v-model="form.newPsw" :maxlength="50"></MyInput>
                        <p v-if="errorMessage" class="form-field__error">{{ errorMessage }}</p>
                    </div>
                </VeeField>
                <VeeField name="confirmPsw" v-model="form.confirmPsw" v-slot="{ errorMessage }">
                    <div class="psw-field psw-field--spaced">
                        <MyInput :label="$t('confirmPassword')" mode="password" v-model="form.confirmPsw" :maxlength="50"></MyInput>
                        <p v-if="errorMessage" class="form-field__error">{{ errorMessage }}</p>
                    </div>
                </VeeField>
            </VeeForm>
            <div class="content-remark">{{ $t('passwordRequirement') }}</div>
            <LongButton class="mt-64" :text="$t('modifyPassword')" @click="submitFun"></LongButton>
        </div>
    </div>
</template>

<script>
import md5 from 'js-md5';
import { update_password } from '@/api/modules/mine.js';
import { useMainStore } from '@/store';
import { yup, toTypedSchema, passwordField } from '@/utils/formValidation.js';
import NavBar from '@/components/NavBar/NavBar.vue';
import MyInput from '@/components/MyInput/MyInput.vue';
import LongButton from '@/components/LongButton/LongButton.vue';
import { showSuccessToast, showLoadingToast, closeToast} from 'vant';
export default {
    components: {
        NavBar,
        MyInput,
        LongButton
    },
    data() {
        return {
            form: {
                oldPsw: '',
                newPsw: '',
                confirmPsw: ''
            }
        };
    },
    computed: {
        userInfo() {
            return useMainStore().userInfo;
        },
        isNewUser() {
            return !this.userInfo.existPwd;
        },
        schema() {
            const fields = {};
            if (!this.isNewUser) {
                fields.oldPsw = passwordField(this.$t('enterOldPassword'), this.$t('passwordRequirement'));
            }
            fields.newPsw = passwordField(this.$t('enterNewPassword'), this.$t('passwordRequirement'));
            fields.confirmPsw = yup
                .string()
                .required(this.$t('confirmNewPassword'))
                .oneOf([yup.ref('newPsw')], this.$t('passwordsDoNotMatch'));
            return toTypedSchema(yup.object(fields));
        }
    },
    methods: {
        async submitFun() {
            const { valid, errors } = await this.$refs.pswForm.validate();
            if (!valid) {
                this.$toast(Object.values(errors)[0]);
                return;
            }
            const { oldPsw, newPsw } = this.form;
            const data = {
                oldPassword: md5(oldPsw),
                newPassword: md5(newPsw)
            };
            this.updatePassword(data);
        },
        async updatePassword(data) {
            showLoadingToast({ forbidClick: true, duration: 0 });
            const res = await update_password(data);
            if (res.code === '200') {
                setTimeout(() => {
                    // this.historyBack()
                    this.$router.back();
                }, 1500);
                closeToast();
                showSuccessToast({ message: this.$t('modificationSuccess') });
            }
        }
    }
};
</script>

<style lang="scss" scoped>
.psw {
    width: 100%;

    .content {
        width: inherit;
        padding: 16px 16px 0 16px;
        box-sizing: border-box;

        &-remark {
            width: 100%;
            color: #999999;
            font-weight: 400;
            font-size: 14px;
            line-height: 18px;
            margin-top: 8px;
        }
    }
}

.psw-field--spaced {
    margin-top: 16px;
}

.mt-32 {
    margin-top: 16px;
}

.mt-64 {
    margin-top: 32px;
}
</style>
