<template>
    <!--修改手机-->
    <Modal v-model="visible" :title="$t('editMobile')" size="md" :confirm-text="confirmText" @confirm="submitFun" @cancel="visible = false">
        <validation-observer v-show="pageStatus === 1" ref="oldPhoneRules" tag="form">
            <b-row>
                <b-col lg="12" md="12" sm="12">
                    <!--手机号码-->
                    <b-form-group :label="$t('originalMobile')">
                        <b-input-group>
                            <b-input-group-prepend>
                                <b-dropdown disabled text="US +1" variant="secondary">
                                    <b-dropdown-item>US +1</b-dropdown-item>
                                </b-dropdown>
                            </b-input-group-prepend>
                            <!--原手机号码-->
                            <b-form-input v-model="oldMobile" disabled :placeholder="$t('originalMobile')" />
                        </b-input-group>
                    </b-form-group>
                </b-col>
            </b-row>
            <b-row class="mb-20">
                <b-col lg="12" md="12" sm="12">
                    <!--验证码-->
                    <ValidateCode v-model="oldValidateCode" @click="sendValidateCodeFun"></ValidateCode>
                </b-col>
            </b-row>
        </validation-observer>

        <!--新手机号码-->
        <validation-observer v-show="pageStatus === 2" ref="newPhoneRules" tag="form">
            <b-row>
                <b-col lg="12" md="12" sm="12">
                    <!--新手机号码-->
                    <b-form-group :label="$t('newMobile')">
                        <validation-provider #default="{ errors }" :name="$t('newMobile')" vid="newMobile" rules="required">
                            <b-input-group :class="errors.length > 0 ? 'is-invalid' : null">
                                <b-input-group-prepend>
                                    <b-dropdown :text="areaCode" variant="outline-primary">
                                        <b-dropdown-item>US +1</b-dropdown-item>
                                    </b-dropdown>
                                </b-input-group-prepend>
                                <b-form-input v-model="newMobile" type="number" :placeholder="$t('newMobile')" />
                            </b-input-group>
                            <small class="text-danger">{{ errors[0] }}</small>
                        </validation-provider>
                    </b-form-group>
                </b-col>
            </b-row>
            <b-row class="mb-20">
                <b-col lg="12" md="12" sm="12">
                    <ValidateCode v-model="newValidateCode" @click="sendValidateCodeFun"></ValidateCode>
                </b-col>
            </b-row>
        </validation-observer>
    </Modal>
</template>

<script>
// import { required, email } from '@validations'
import { send_oldMobile_sms, check_verify_reset, send_newMobile_sms, reset_mobile } from '@/api/modules/account';
import { mapState } from 'vuex';
import ValidateCode from '@/components/ValidateCode/ValidateCode';

export default {
    components: {
        ValidateCode
    },
    data() {
        return {
            visible: false,
            // 电话的区号
            areaCode: 'US +1',
            // 当前的进度
            pageStatus: 1,
            // 当前的验证码
            oldValidateCode: '',
            newValidateCode: '',
            // 旧的手机号
            oldMobile: '',
            // 新手机号码
            newMobile: ''
        };
    },
    computed: {
        ...mapState('user', ['userInfo']),
        confirmText() {
            // 下一步
            return this.pageStatus === 1 ? this.$t('nextStep') : this.$t('save');
        }
    },
    watch: {
        pageStatus() {
            clearInterval(this.countDownInterval);
            this.newMobile = '';
            // 获取验证码
            this.validateCode = '';
        },
        visible(newVal) {
            this.oldMobile = this.userInfo.mobile;
            if (!newVal) {
                this.pageStatus = 1;
                this.oldValidateCode = '';
                this.newValidateCode = '';
                this.newMobile = '';
            }
        }
    },
    created() {
        // this.$extend('name', {
        //   validate(value) {
        //     return value.length < 5
        //   },
        //   message: '最多40个字'
        // })
    },
    methods: {
        submitFun() {
            if (this.pageStatus === 1) {
                this.$refs.oldPhoneRules.validate().then((success) => {
                    if (!success) {
                        return;
                    }

                    check_verify_reset({
                        verifyCode: this.oldValidateCode
                    }).then(() => {
                        this.pageStatus = 2;
                    });
                });
            } else {
                this.$refs.newPhoneRules.validate().then((success) => {
                    if (!success) {
                        return;
                    }
                    reset_mobile({
                        mobile: this.newMobile,
                        verifyCode: this.newValidateCode
                    }).then(() => {
                        this.visible = false;
                        this.$store.dispatch('user/getAccountDetail');
                        this.$message.success();
                    });
                });
            }
        },
        sendValidateCodeFun() {
            if (this.pageStatus === 1) {
                send_oldMobile_sms({ mobile: this.oldMobile }).then((res) => {});
            } else {
                send_newMobile_sms({ mobile: this.newMobile }).then((res) => {});
            }
        }
    }
};
</script>

<style lang="scss" scoped></style>
