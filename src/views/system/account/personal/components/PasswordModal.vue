<template>
    <!--修改密码-->
    <Modal v-model="visible" :title="$t('editPassword')" size="md" @confirm="submit" @cancel="visible = false">
        <validation-observer ref="passwordRules" tag="form">
            <b-row class="mb-20">
                <b-col lg="12" md="12" sm="12">
                    <b-form>
                        <validation-provider #default="{ errors }" :name="$t('oldPassword')" rules="required">
                            <!--旧密码-->
                            <b-form-group :label="$t('oldPassword')">
                                <b-input-group class="input-group-merge">
                                    <b-form-input id="old-psw" v-model="form.oldPassword" :type="oldType" :placeholder="$t('oldPassword')" />
                                    <b-input-group-append is-text>
                                        <feather-icon :icon="oldPasswordIcon" class="cursor-pointer" @click="oldPasswordVisibility" />
                                    </b-input-group-append>
                                </b-input-group>
                                <small class="text-danger">{{ errors[0] }}</small>
                            </b-form-group>
                        </validation-provider>
                        <validation-provider #default="{ errors }" :name="$t('newPassword')" rules="required">
                            <!--新密码-->
                            <b-form-group :label="$t('newPassword')">
                                <b-input-group class="input-group-merge">
                                    <b-form-input id="new-psw" v-model="form.newPassword" :type="newType" :placeholder="$t('newPassword')" />
                                    <b-input-group-append is-text>
                                        <feather-icon :icon="newPasswordIcon" class="cursor-pointer" @click="newPasswordVisibility" />
                                    </b-input-group-append>
                                </b-input-group>
                                <small class="text-danger">{{ errors[0] }}</small>
                            </b-form-group>
                        </validation-provider>
                        <validation-provider #default="{ errors }" :name="$t('confirmPassword')" rules="required|confirmPsw">
                            <!--确认密码-->
                            <b-form-group :label="$t('confirmPassword')">
                                <b-input-group class="input-group-merge">
                                    <b-form-input id="confirm-psw" v-model="form.confirmPassword" :type="confirmType" :placeholder="$t('confirmPassword')" />
                                    <b-input-group-append is-text>
                                        <feather-icon :icon="confirmPasswordIcon" class="cursor-pointer" @click="confirmPasswordVisibility" />
                                    </b-input-group-append>
                                </b-input-group>
                                <small class="text-danger">{{ errors[0] }}</small>
                            </b-form-group>
                        </validation-provider>
                    </b-form>
                </b-col>
            </b-row>
        </validation-observer>
    </Modal>
</template>

<script>
import { edit_password } from '@/api/modules/account';
import md5 from 'js-md5';

export default {
    data() {
        return {
            visible: false,
            oldType: 'password',
            newType: 'password',
            confirmType: 'password',
            form: {
                oldPassword: '',
                newPassword: '',
                confirmPassword: ''
            }
        };
    },
    computed: {
        oldPasswordIcon() {
            return this.oldType === 'password' ? 'EyeIcon' : 'EyeOffIcon';
        },
        newPasswordIcon() {
            return this.newType === 'password' ? 'EyeIcon' : 'EyeOffIcon';
        },
        confirmPasswordIcon() {
            return this.confirmType === 'password' ? 'EyeIcon' : 'EyeOffIcon';
        }
    },
    watch: {
        visible(newVal) {
            if (!newVal) {
                Object.assign(this.$data, this.$options.data());
            }
        }
    },
    mounted() {
        this.$extend('confirmPsw', {
            validate: (value) => value === this.form.newPassword,
            // 两次密码不一致
            message: this.$t('twoPswNotMatch')
        });
    },
    methods: {
        oldPasswordVisibility() {
            this.oldType = this.oldType === 'password' ? 'text' : 'password';
        },
        newPasswordVisibility() {
            this.newType = this.newType === 'password' ? 'text' : 'password';
        },
        confirmPasswordVisibility() {
            this.confirmType = this.confirmType === 'password' ? 'text' : 'password';
        },
        submit() {
            this.$refs.passwordRules.validate().then((success) => {
                if (!success) {
                    return;
                }
                const { form } = this;
                edit_password({
                    oldPassword: md5(form.oldPassword + process.env.VUE_APP_PSW_KEY),
                    newPassword: md5(form.newPassword + process.env.VUE_APP_PSW_KEY)
                }).then(() => {
                    this.visible = false;
                    this.$message.success();
                });
            });
        }
    }
};
</script>

<style></style>
