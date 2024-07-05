<template>
    <div class="auth-wrapper auth-v2">
        <b-row class="auth-inner m-0">
            <!-- Brand logo-->
            <b-link class="brand-logo">
                <vuexy-logo />

                <!-- <h2 class="brand-text text-primary ml-1">Front</h2> -->
            </b-link>
            <!-- /Brand logo-->

            <!-- Left Text-->
            <b-col lg="8" class="d-none d-lg-flex align-items-center p-5">
                <div class="w-100 d-lg-flex align-items-center justify-content-center px-5">
                    <b-img fluid :src="imgUrl" alt="Forgot password V2" />
                </div>
            </b-col>
            <!-- /Left Text-->

            <!-- Forgot password-->
            <b-col lg="4" class="d-flex align-items-center auth-bg px-2 p-lg-5">
                <b-col sm="8" md="6" lg="12" class="px-xl-2 mx-auto">
                    <!--Forgot Password-->
                    <b-card-title class="mb-1">{{ $t('forgotPassword') }} 🔒</b-card-title>
                    <b-card-text class="mb-2">{{ $t('forgotRemark') }}</b-card-text>

                    <!-- form -->
                    <validation-observer ref="resetPasswordForm" #default="{ invalid }">
                        <b-form class="auth-reset-password-form mt-2" @submit.prevent="resetPassword">
                            <!-- email -->
                            <b-form-group :label="$t('mobile')" label-for="reset-password-mobile">
                                <validation-provider #default="{ errors }" :name="$t('mobile')" vid="mobile" rules="required">
                                    <b-form-input id="reset-password-mobile" v-model="mobile" name="reset-password-mobile" :state="errors.length > 0 ? false : null" :placeholder="$t('mobile')" />
                                    <small class="text-danger">{{ errors[0] }}</small>
                                </validation-provider>
                            </b-form-group>

                            <b-form-group>
                                <div class="d-flex justify-content-between">
                                    <label for="reset-password-validate-code">{{ $t('verificationCode') }}</label>
                                </div>
                                <validation-provider #default="{ errors }" :name="$t('verificationCode')" vid="validateCode" rules="required">
                                    <b-input-group class="input-group-merge" :class="errors.length > 0 ? 'is-invalid' : null">
                                        <b-form-input
                                            id="reset-password-validate-code"
                                            v-model="validateCode"
                                            :state="errors.length > 0 ? false : null"
                                            class="form-control-merge"
                                            name="reset-password-validate-code"
                                            :placeholder="$t('verificationCode')"
                                        />
                                        <b-input-group-append>
                                            <b-button variant="primary" :disabled="sendFlag" @click="sendValidateCode">
                                                {{ sendText }}
                                            </b-button>
                                        </b-input-group-append>
                                    </b-input-group>
                                    <small class="text-danger">{{ errors[0] }}</small>
                                </validation-provider>
                            </b-form-group>

                            <!-- password -->
                            <b-form-group label-for="reset-password-password" :label="$t('password')">
                                <validation-provider #default="{ errors }" :name="$t('password')" vid="password" rules="required">
                                    <b-input-group class="input-group-merge" :class="errors.length > 0 ? 'is-invalid' : null">
                                        <b-form-input
                                            id="reset-password-password"
                                            v-model="password"
                                            class="form-control-merge"
                                            :type="passwordFieldType"
                                            :state="errors.length > 0 ? false : null"
                                            name="reset-password-password"
                                            placeholder="············"
                                        />
                                        <b-input-group-append is-text>
                                            <feather-icon :icon="passwordToggleIcon" class="cursor-pointer" @click="togglePasswordVisibility" />
                                        </b-input-group-append>
                                    </b-input-group>
                                    <small class="text-danger">{{ errors[0] }}</small>
                                </validation-provider>
                            </b-form-group>

                            <!-- <b-form-group>
                <b-form-checkbox
                  id="register-privacy-policy"
                  v-model="status"
                  name="checkbox-1"
                >
                  I agree to
                  <b-link>privacy policy & terms</b-link>
                </b-form-checkbox>
              </b-form-group> -->

                            <b-button variant="primary" block type="submit" :disabled="invalid">
                                {{ $t('resetPassword') }}
                            </b-button>
                        </b-form>
                    </validation-observer>

                    <p class="text-center mt-2">
                        <b-link :to="{ name: 'auth-login' }">
                            <feather-icon icon="ChevronLeftIcon" />
                            {{ $t('backToLogin') }}
                        </b-link>
                    </p>
                </b-col>
            </b-col>
            <!-- /Forgot password-->
        </b-row>
    </div>
</template>

<script>
import { resetPwd, sendResetPwdValidateCode } from '@/api/modules/user';
import md5 from 'js-md5';
/* eslint-disable global-require */
import { ValidationProvider, ValidationObserver } from 'vee-validate';
import { togglePasswordVisibility } from '@core/mixins/ui/forms';
import VuexyLogo from '@core/layouts/components/Logo.vue';
import {
    // BRow,
    // BCol,
    // BLink,
    BCardTitle
    // BCardText,
    // BImg,
    // BForm,
    // BInputGroupAppend,
    // BFormGroup,
    // BFormInput,
    // BInputGroup,
    // BButton,
} from 'bootstrap-vue';
import { required, email } from '@validations';
import store from '@/store/index';
import ToastificationContent from '@core/components/toastification/ToastificationContent.vue';

export default {
    components: {
        VuexyLogo,
        // BRow,
        // BCol,
        // BLink,
        // BImg,
        // BForm,
        // BButton,
        // BFormGroup,
        // BInputGroup,
        // BFormInput,
        BCardTitle,
        // BInputGroupAppend,
        // BCardText,
        ValidationProvider,
        ValidationObserver
    },
    mixins: [togglePasswordVisibility],
    data() {
        return {
            mobile: '',
            password: '',
            sendText: this.$t('send'),
            validateCode: '',
            countdown: 60,
            sideImg: require('@/assets/images/pages/forgot-password-v2.svg'),
            // validation
            required,
            email,
            fromRoutePath: null
        };
    },
    computed: {
        sendFlag() {
            return !(this.countdown === 60 && this.mobile.length > 0);
        },
        passwordToggleIcon() {
            return this.passwordFieldType === 'password' ? 'EyeIcon' : 'EyeOffIcon';
        },
        imgUrl() {
            if (store.state.appConfig.layout.skin === 'dark') {
                // eslint-disable-next-line vue/no-side-effects-in-computed-properties
                this.sideImg = require('@/assets/images/pages/forgot-password-v2-dark.svg');
                return this.sideImg;
            }
            return this.sideImg;
        }
    },
    beforeRouteEnter(to, from, next) {
        next((vm) => {
            vm.fromRoutePath = from.name;
        });
    },
    methods: {
        startCountdown() {
            this.countdown--;
            this.sendText = `${this.$t('send')}(${this.countdown})`;
            if (this.countdown > 0) {
                setTimeout(() => {
                    this.startCountdown();
                }, 1000);
            } else {
                this.countdown = 60;
                this.sendText = this.$t('send');
            }
        },
        sendValidateCode() {
            sendResetPwdValidateCode({
                mobile: this.mobile
            }).then((res) => {
                this.startCountdown();
            });
        },
        resetPassword() {
            this.$refs.resetPasswordForm.validate().then((success) => {
                if (success) {
                    resetPwd({
                        mobile: this.mobile,
                        password: md5(this.password + process.env.VUE_APP_PSW_KEY),
                        ver: this.validateCode
                    }).then((res) => {
                        this.$toast(
                            {
                                component: ToastificationContent,
                                props: {
                                    title: 'Success',
                                    icon: 'BellIcon',
                                    text: '密码重置成功,请登录',
                                    variant: 'success'
                                }
                            },
                            {
                                position: 'top-center'
                            }
                        );
                        if (this.fromRoutePath.includes('product') || this.fromRoutePath.includes('pay')) {
                            this.$router.push({
                                name: 'pay-set',
                                params: {
                                    tabIndex: 1
                                }
                            });
                        } else {
                            this.$router.replace('/');
                        }
                    });
                }
            });
        }
    }
};
</script>

<style lang="scss">
@import '@core/scss/vue/pages/page-auth.scss';
</style>
