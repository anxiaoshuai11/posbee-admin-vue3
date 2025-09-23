<template>
    <div class="auth-wrapper auth-v2">
        <b-row class="auth-inner m-0">
            <!-- Brand logo-->
            <b-link class="brand-logo">
                <vuexy-logo />
                <!--<h2 class="brand-text text-primary ml-1">Front</h2> -->
            </b-link>
            <!-- /Brand logo-->

            <!-- Left Text-->
            <b-col lg="8" class="d-none d-lg-flex align-items-center p-5">
                <div class="w-100 d-lg-flex align-items-center justify-content-center px-5">
                    <b-img fluid :src="imgUrl" alt="Login V2" />
                </div>
            </b-col>
            <!-- /Left Text-->

            <!-- Login-->
            <b-col lg="4" class="d-flex align-items-center auth-bg px-2 p-lg-5">
                <b-col sm="8" md="6" lg="12" class="px-xl-2 mx-auto">
                    <!--Welcome to Posbee!-->
                    <b-card-title class="mb-1 font-weight-bold" title-tag="h2">{{ $t('welcomePosbee') }} 👋</b-card-title>
                    <b-card-text class="mb-2">
                        {{ $t('signInAccountAdventure') }}
                    </b-card-text>

                    <!-- <b-alert variant="primary" show>
                        <div class="alert-body font-small-2">
                            <p>
                                <small class="mr-50"><span class="font-weight-bold">Admin:</span> admin@demo.com |
                                    admin</small>
                            </p>
                            <p>
                                <small class="mr-50"><span class="font-weight-bold">Client:</span> client@demo.com
                                    | client</small>
                            </p>
                        </div>
                        <feather-icon v-b-tooltip.hover.left="'This is just for ACL demo purpose'" icon="HelpCircleIcon"
                            size="18" class="position-absolute" style="top: 10; right: 10" />
                    </b-alert> -->

                    <!-- form -->
                    <validation-observer ref="loginForm" #default="{ invalid }">
                        <b-form class="auth-login-form mt-2" @submit.prevent="login">
                            <!-- Mobile -->
                            <b-form-group :label="$t('mobile')" label-for="login-mobile">
                                <validation-provider #default="{ errors }" :name="$t('mobile')" vid="mobile" rules="required">
                                    <b-form-input
                                        id="login-mobile"
                                        v-model="mobile"
                                        :state="errors.length > 0 ? false : null"
                                        name="login-mobile"
                                        :placeholder="$t('mobile')"
                                        onkeyup="value = value.replace(/[^\d]/g, '')"
                                    />
                                    <small class="text-danger">{{ errors[0] }}</small>
                                </validation-provider>
                            </b-form-group>

                            <!-- forgot password -->
                            <b-form-group v-if="signType == 'pwd'">
                                <div class="d-flex justify-content-between">
                                    <label for="login-password">{{ $t('password') }}</label>
                                    <!-- <b-link :to="{ name: 'auth-forgot-password' }"> -->
                                    <small style="color: #7367f0; cursor: pointer" @click="goForget">{{ $t('forgotPassword') }}</small>
                                    <!-- </b-link> -->
                                </div>
                                <validation-provider #default="{ errors }" :name="$t('password')" vid="password" rules="required">
                                    <b-input-group class="input-group-merge" :class="errors.length > 0 ? 'is-invalid' : null">
                                        <b-form-input
                                            id="login-password"
                                            v-model="password"
                                            :state="errors.length > 0 ? false : null"
                                            class="form-control-merge"
                                            :type="passwordFieldType"
                                            name="login-password"
                                            :placeholder="$t('password')"
                                            autocomplete="off"
                                        />
                                        <b-input-group-append is-text>
                                            <feather-icon class="cursor-pointer" :icon="passwordToggleIcon" @click="togglePasswordVisibility" />
                                        </b-input-group-append>
                                    </b-input-group>
                                    <small class="text-danger">{{ errors[0] }}</small>
                                </validation-provider>
                            </b-form-group>

                            <!-- validate code -->
                            <b-form-group v-if="signType == 'validateCode'">
                                <div class="d-flex justify-content-between">
                                    <label for="login-validate-code">{{ $t('verificationCode') }}</label>
                                </div>
                                <validation-provider #default="{ errors }" :name="$t('verificationCode')" vid="validateCode" rules="required">
                                    <b-input-group class="input-group-merge" :class="errors.length > 0 ? 'is-invalid' : null">
                                        <b-form-input
                                            id="login-validate-code"
                                            v-model="validateCode"
                                            :state="errors.length > 0 ? false : null"
                                            class="form-control-merge"
                                            name="login-validate-code"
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

                            <!-- Remember Me -->
                            <b-form-group>
                                <b-form-checkbox id="remember-me" v-model="status" name="checkbox-1">
                                    {{ $t('rememberMe') }}
                                </b-form-checkbox>
                            </b-form-group>

                            <!-- submit buttons -->
                            <b-button type="submit" variant="primary" block :disabled="invalid">
                                {{ $t('signInTex') }}
                            </b-button>
                        </b-form>
                    </validation-observer>

                    <b-card-text class="text-center mt-2">
                        <!--New on our platform?-->
                        <span>{{ $t('newPlatform') }}</span>
                        <b-link :to="{ name: 'auth-register' }">
                            <!--Create an account-->
                            <span>&nbsp;{{ $t('createAccount') }}</span>
                        </b-link>
                    </b-card-text>

                    <!-- or -->
                    <div class="divider my-2">
                        <div class="divider-text">
                            {{ $t('or') }}
                        </div>
                    </div>

                    <!-- social buttons -->
                    <div class="d-flex justify-content-center">
                        <!-- Sign in with verification code-->
                        <b-button v-if="signType == 'pwd'" variant="flat-primary" @click="signType = 'validateCode'">
                            {{ $t('signVerificationCode') }}
                        </b-button>
                        <!--Sign in with password-->
                        <b-button v-if="signType == 'validateCode'" variant="flat-primary" @click="signType = 'pwd'">
                            {{ $t('signPassword') }}
                        </b-button>
                    </div>
                    <!-- <div class="auth-footer-btn d-flex justify-content-center">
            <b-button variant="facebook" href="javascript:void(0)">
              <feather-icon icon="FacebookIcon" />
            </b-button>
            <b-button variant="twitter" href="javascript:void(0)">
              <feather-icon icon="TwitterIcon" />
            </b-button>
            <b-button variant="google" href="javascript:void(0)">
              <feather-icon icon="MailIcon" />
            </b-button>
            <b-button variant="github" href="javascript:void(0)">
              <feather-icon icon="GithubIcon" />
            </b-button>
          </div> -->
                </b-col>
                <div class="lang-footer-btn d-flex justify-content-center">
                    <b-nav>
                        <Locale />
                    </b-nav>
                </div>
            </b-col>
            <!-- /Login-->
        </b-row>
    </div>
</template>

<script>
import { pwd_login, validate_code_login, send_login_validate_code } from '@/api/modules/user';
import { getLastMerchant, get_merchant_list, get_other_store_list } from '@/api/modules/merchant';
/* eslint-disable global-require */
import { ValidationProvider, ValidationObserver } from 'vee-validate';
import VuexyLogo from '@core/layouts/components/Logo.vue';
import { BCardText, BCardTitle, BNav, VBTooltip } from 'bootstrap-vue';
import useJwt from '@/auth/jwt/useJwt';
import { required, email } from '@validations';
import { togglePasswordVisibility } from '@core/mixins/ui/forms';
import store from '@/store/index';
import { getHomeRouteForLoggedInUser } from '@/auth/utils';
import md5 from 'js-md5';
import Locale from '@core/layouts/components/app-navbar/components/Locale.vue';
import ToastificationContent from '@core/components/toastification/ToastificationContent.vue';
import { mapState } from 'vuex';

export default {
    directives: {
        'b-tooltip': VBTooltip
    },
    components: {
        BCardText,
        BCardTitle,
        VuexyLogo,
        ValidationProvider,
        ValidationObserver,
        BNav,
        Locale
    },
    mixins: [togglePasswordVisibility],
    data() {
        return {
            sendText: this.$t('send'),
            signType: 'pwd',
            status: '',
            password: '',
            mobile: '',
            validateCode: '',
            sideImg: require('@/assets/images/pages/login-v2.svg'),

            // validation rules
            required,
            email,
            countdown: 60
        };
    },
    computed: {
        ...mapState('user', ['organizationList', 'otherMerchantList']),
        sendFlag() {
            return !(this.countdown === 60 && this.mobile.length > 0);
        },
        passwordToggleIcon() {
            return this.passwordFieldType === 'password' ? 'EyeIcon' : 'EyeOffIcon';
        },
        imgUrl() {
            if (store.state.appConfig.layout.skin === 'dark') {
                // eslint-disable-next-line vue/no-side-effects-in-computed-properties
                this.sideImg = require('@/assets/images/pages/login-v2-dark.svg');
                return this.sideImg;
            }
            return this.sideImg;
        }
    },
    mounted() {
        this.mobile = localStorage.getItem('posbee_login_mobile') || '';
        if (this.mobile) {
            this.status = true;
        }
    },
    methods: {
        goForget() {
            this.$router.push({ name: 'auth-forgot-password' });
        },
        startCountdown() {
            this.countdown--;
            this.sendText = `${this.$t('send')}(${this.countdown})`;
            if (this.countdown > 0) {
                setTimeout(() => {
                    this.startCountdown();
                }, 1000);
            } else {
                this.countdown = 60;
                this.sendText = `${this.$t('send')}`;
            }
        },
        sendValidateCode() {
            send_login_validate_code({
                mobile: this.mobile
            }).then(async () => {
                this.startCountdown();
            });
        },
        //先判断merchant有没有数据，没有再判断是不是员工账号
        async getMerchantStoreList(userData) {
            const organizationList = await get_merchant_list();
            this.$store.commit('user/UPDATE_ORGANIZATION_LIST', organizationList);
            const org = organizationList.find((org) => org.merchantList.some((mer) => mer.merchantId === userData.merchantId));
            this.$store.commit('user/UPDATE_CURRENT_ORGANIZATION', org);
            const otherMerchant = await get_other_store_list();
            this.$store.commit('user/UPDATE_OHTER_MERCHANT_LIST', otherMerchant);
            const merchantListEmpty = this.organizationList.every((item) => item.merchantList.length === 0);
            if (merchantListEmpty && this.otherMerchantList.length === 0) {
                this.$router.replace({ name: 'apps-merchant-add' });
            }
        },
        //登录
        login() {
            this.$refs.loginForm.validate().then((success) => {
                if (success) {
                    //登录的时候清除掉免密登录的信息，保证是账号密码登录
                    this.$store.commit('user/UPDATE_VISIT_TOKEN', null);
                    if (this.signType == 'pwd') {
                        pwd_login({
                            mobile: this.mobile,
                            password: md5(this.password + process.env.VUE_APP_PSW_KEY)
                        })
                            .then(async (userData) => {
                                this.$store.commit('user/UPDATE_USERINFO', userData);
                                this.getMerchantStoreList(userData);

                                //先判断是否需要跳转到指定页面(比如跳转到评价列表页面)
                                let path = this.$route.query.path;
                                if (path) {
                                    this.$router.push({ path: `/${path}`, replace: true });
                                } else {
                                    let curr = store.state.user.preRoute;
                                    if (!curr) {
                                        this.$router.replace('/');
                                    } else {
                                        this.$router.push({ path: curr, replace: true });
                                    }
                                }
                            })
                            .catch((err) => {
                                this.$refs.loginForm.setErrors(`${err}`);
                            });
                    } else if (this.signType == 'validateCode') {
                        validate_code_login({
                            mobile: this.mobile,
                            ver: this.validateCode
                        })
                            .then(async (userData) => {
                                this.$store.commit('user/UPDATE_USERINFO', userData);
                                this.getMerchantStoreList(userData);
                                this.$router.replace('/');
                            })
                            .catch((err) => {
                                this.$refs.loginForm.setErrors(`${err}`);
                            });
                    }

                    if (this.status) {
                        localStorage.setItem('posbee_login_mobile', this.mobile);
                    } else {
                        localStorage.removeItem('posbee_login_mobile');
                    }
                }
            });
        }
    }
};
</script>

<style lang="scss">
@import '@core/scss/vue/pages/page-auth.scss';

[dir] .b-nav-dropdown .dropdown-toggle::after {
    content: none !important;
}

.lang-footer-btn {
    position: absolute;
    width: 100%;
    bottom: 2rem;
    left: 50%;
    transform: translate(-50%, 0);
}
</style>
