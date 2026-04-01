<template>
    <div class="auth-wrapper auth-v2">
        <b-row class="auth-inner m-0">
            <!-- Brand logo-->
            <b-link class="brand-logo">
                <vuexy-logo />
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
            <b-col lg="4" class="d-flex align-items-start auth-bg px-2 p-lg-3">
                <b-col sm="8" md="6" lg="12" class="px-xl-2 mx-auto auth-content-wrapper">
                    <!--Welcome to Posbee!-->
                    <template v-if="currentStep !== 'setPassword'">
                        <b-card-title class="mb-1 font-weight-bold" title-tag="h1">{{ $t('welcomePosbee') }}</b-card-title>
                        <b-card-text class="mb-2">
                            {{ $t('signInAccountAdventure') }}
                        </b-card-text>
                    </template>

                    <!-- 步骤1: 输入手机号 -->
                    <validation-observer v-if="currentStep === 'mobile'" ref="mobileForm" #default="{ invalid }">
                        <b-form class="auth-login-form mt-2" @submit.prevent="handleNextStep">
                            <!-- Mobile -->
                            <b-form-group :label="$t('mobile')" label-for="login-mobile">
                                <validation-provider #default="{ errors }" :name="$t('mobile')" vid="mobile" rules="required">
                                    <b-form-input
                                        id="login-mobile"
                                        v-model="mobileForm.mobile"
                                        :state="errors.length > 0 ? false : null"
                                        name="login-mobile"
                                        :placeholder="$t('mobile')"
                                        maxlength="11"
                                        @keyup.native="mobileForm.mobile = mobileForm.mobile.replace(/[^\d]/g, '')"
                                    />
                                    <small class="text-danger">{{ errors[0] }}</small>
                                </validation-provider>
                            </b-form-group>

                            <!-- submit buttons -->
                            <b-button type="submit" variant="primary" block :disabled="invalid" :loading="checkingMobile" class="mt-2">
                                {{ $t('nextStep') }}
                            </b-button>
                        </b-form>

                        <!-- 新客户注册链接 -->
                        <b-card-text class="text-center mt-2">
                            <span>{{ $t('newPlatform') }}</span>
                            <b-link :to="{ name: 'auth-register' }">
                                <span>&nbsp;{{ $t('createAccount') }}</span>
                            </b-link>
                        </b-card-text>
                    </validation-observer>

                    <!-- 步骤2: 登录表单（非首次登录或首次登录的验证码/密码登录） -->
                    <validation-observer v-else-if="currentStep === 'login'" ref="loginForm" #default="{ invalid }">
                        <b-form class="auth-login-form mt-2" @submit.prevent="handleLogin">
                            <!-- 显示手机号（334 格式），可修改 -->
                            <div class="mobile-display-wrapper mb-1 d-flex justify-content-between align-items-center">
                                <span>{{ displayMobile }}</span>
                                <small style="color: #7367f0; cursor: pointer" @click="goBackToMobile">{{ $t('modify') }}</small>
                            </div>

                            <!-- 密码登录 -->
                            <b-form-group v-if="signType === 'pwd'">
                                <label for="login-password">{{ $t('password') }}</label>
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
                                <!-- 记住密码和忘记密码 -->
                                <div class="d-flex justify-content-between align-items-center mt-1">
                                    <b-form-checkbox v-model="rememberPassword" class="remember-password-checkbox">
                                        {{ $t('rememberPassword') }}
                                    </b-form-checkbox>
                                    <b-link class="forgot-password-link" @click="goForget">
                                        {{ $t('forgotPassword') }}
                                    </b-link>
                                </div>
                            </b-form-group>

                            <!-- 验证码登录 -->
                            <b-form-group v-if="signType === 'validateCode'">
                                <label for="login-validate-code">{{ $t('verificationCode') }}</label>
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

                            <!-- submit buttons -->
                            <SubmitButton type="submit" variant="primary" block :disabled="invalid" :loading.sync="logging" style="width: 100%; margin-top: 10px">
                                {{ $t('signInTex') }}
                            </SubmitButton>
                        </b-form>
                    </validation-observer>

                    <!-- 步骤3: 设置密码（首次登录） -->
                    <div v-else-if="currentStep === 'setPassword'" class="auth-login-form mt-2">
                        <b-card-title class="mb-1 font-weight-bold" title-tag="h1">
                            {{ $t('setPassword') }}
                        </b-card-title>
                        <b-card-text class="mb-2">
                            {{ $t('firstLoginSetPasswordTip') }}
                        </b-card-text>

                        <validation-observer ref="passwordForm" #default="{ invalid }">
                            <b-form @submit.prevent="handleSetPassword">
                                <b-form-group :label="$t('newPassword')" label-for="new-password">
                                    <validation-provider #default="{ errors }" :name="$t('newPassword')" vid="newPassword" rules="required">
                                        <b-input-group class="input-group-merge" :class="errors.length > 0 ? 'is-invalid' : null">
                                            <b-form-input
                                                id="new-password"
                                                v-model="passwordForm.newPassword"
                                                :state="errors.length > 0 ? false : null"
                                                class="form-control-merge"
                                                :type="newPasswordFieldType"
                                                :placeholder="$t('newPassword')"
                                                autocomplete="off"
                                                @keyup.native="passwordForm.newPassword = passwordForm.newPassword.replace(/[\u4e00-\u9fa5]/g, '')"
                                            />
                                            <b-input-group-append is-text>
                                                <feather-icon class="cursor-pointer" :icon="newPasswordToggleIcon" @click="toggleNewPasswordVisibility" />
                                            </b-input-group-append>
                                        </b-input-group>
                                        <small class="text-danger">{{ errors[0] }}</small>
                                    </validation-provider>
                                </b-form-group>

                                <b-form-group :label="$t('confirmPassword')" label-for="confirm-password">
                                    <validation-provider #default="{ errors }" :name="$t('confirmPassword')" vid="confirmPassword" :rules="{ required: true, confirmed: 'newPassword' }">
                                        <b-input-group class="input-group-merge" :class="errors.length > 0 ? 'is-invalid' : null">
                                            <b-form-input
                                                id="confirm-password"
                                                v-model="passwordForm.confirmPassword"
                                                :state="errors.length > 0 ? false : null"
                                                class="form-control-merge"
                                                :type="confirmPasswordFieldType"
                                                :placeholder="$t('confirmPassword')"
                                                autocomplete="off"
                                                @keyup.native="passwordForm.confirmPassword = passwordForm.confirmPassword.replace(/[\u4e00-\u9fa5]/g, '')"
                                            />
                                            <b-input-group-append is-text>
                                                <feather-icon class="cursor-pointer" :icon="confirmPasswordToggleIcon" @click="toggleConfirmPasswordVisibility" />
                                            </b-input-group-append>
                                        </b-input-group>
                                        <small class="text-danger">{{ errors[0] }}</small>
                                    </validation-provider>
                                </b-form-group>

                                <b-row class="mt-2">
                                    <b-col cols="6" class="pr-1">
                                        <b-button variant="outline-primary" block @click="goBackToLogin">
                                            {{ $t('backToLogin') }}
                                        </b-button>
                                    </b-col>
                                    <b-col cols="6" class="pl-1">
                                        <b-button type="submit" variant="primary" block :disabled="invalid">
                                            {{ $t('confirmAndLogin') }}
                                        </b-button>
                                    </b-col>
                                </b-row>
                            </b-form>
                        </validation-observer>
                    </div>

                    <!-- or -->
                    <!-- <div v-if="currentStep === 'login'" class="divider my-2">
                        <div class="divider-text">
                            {{ $t('or') }}
                        </div>
                    </div> -->

                    <!-- social buttons -->
                    <div v-if="currentStep === 'login'" class="d-flex justify-content-center mt-1">
                        <!-- Sign in with verification code-->
                        <b-button v-if="signType === 'pwd'" variant="flat-primary" @click="signType = 'validateCode'">
                            {{ $t('signVerificationCode') }}
                        </b-button>
                        <!--Sign in with password-->
                        <b-button v-if="signType === 'validateCode'" variant="flat-primary" @click="signType = 'pwd'">
                            {{ $t('signPassword') }}
                        </b-button>
                    </div>

                    <b-card-text v-if="currentStep === 'login'" class="text-center mt-1">
                        <!--New on our platform?-->
                        <span>{{ $t('newPlatform') }}</span>
                        <b-link :to="{ name: 'auth-register' }">
                            <!--Create an account-->
                            <span>&nbsp;{{ $t('createAccount') }}</span>
                        </b-link>
                    </b-card-text>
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
import { pwd_login, validate_code_login, send_login_validate_code, check_has_password, set_password } from '@/api/modules/user';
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
import Cookies from 'js-cookie';
import Locale from '@core/layouts/components/app-navbar/components/Locale.vue';
import ToastificationContent from '@core/components/toastification/ToastificationContent.vue';
import { mapState } from 'vuex';
import { merchantLoginType } from '@/mixins/merchantLoginType';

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
    mixins: [togglePasswordVisibility, merchantLoginType],
    data() {
        return {
            // 步骤管理
            currentStep: 'mobile', // 'mobile' | 'login' | 'setPassword'
            isFirstLogin: false, // 是否首次登录
            checkingMobile: false, // 检查手机号中
            logging: false, // 登录中
            settingPassword: false, // 设置密码中

            // 手机号表单
            mobileForm: {
                mobile: ''
            },

            // 设置密码表单
            passwordForm: {
                newPassword: '',
                confirmPassword: ''
            },

            // 密码显示控制
            newPasswordFieldType: 'password',
            confirmPasswordFieldType: 'password',

            // 登录相关
            sendText: this.$t('send'),
            signType: 'pwd', // 'pwd' | 'validateCode'
            status: '',
            password: '',
            validateCode: '',
            rememberPassword: false, // 记住密码
            sideImg: require('@/assets/images/pages/login-v2.svg'),

            // validation rules
            required,
            email,
            countdown: 60
        };
    },
    computed: {
        ...mapState('user', ['organizationList', 'otherMerchantList']),
        // 步骤2 手机号展示为 3-3-4 格式（如 022 234 5678）
        displayMobile() {
            const m = this.mobileForm.mobile || '';
            if (m.length <= 3) return m;
            if (m.length <= 6) return `${m.slice(0, 3)} ${m.slice(3)}`;
            return `${m.slice(0, 3)} ${m.slice(3, 6)} ${m.slice(6, 11)}`;
        },
        sendFlag() {
            return !(this.countdown === 60 && this.mobileForm.mobile.length > 0);
        },
        passwordToggleIcon() {
            return this.passwordFieldType === 'password' ? 'EyeIcon' : 'EyeOffIcon';
        },
        newPasswordToggleIcon() {
            return this.newPasswordFieldType === 'password' ? 'EyeIcon' : 'EyeOffIcon';
        },
        confirmPasswordToggleIcon() {
            return this.confirmPasswordFieldType === 'password' ? 'EyeIcon' : 'EyeOffIcon';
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
        // 加载记住密码的账号（从 cookie 中获取）
        const rememberedMobile = Cookies.get('posbee_remembered_mobile');
        if (rememberedMobile) {
            this.mobileForm.mobile = rememberedMobile;
            this.status = true;
        } else {
            // 如果没有记住的账号，尝试从 cookie 加载保存的手机号
            const savedMobile = Cookies.get('posbee_login_mobile');
            if (savedMobile) {
                this.mobileForm.mobile = savedMobile;
                this.status = true;
            }
        }
    },
    watch: {
        // 监听记住密码状态变化
        rememberPassword(newVal) {
            if (!newVal && this.mobile) {
                // 取消勾选时，清除保存的密码和账号
                const rememberedMobile = Cookies.get('posbee_remembered_mobile');
                // 只有当前账号是记住的账号时才清除
                if (rememberedMobile === this.mobile) {
                    Cookies.remove('posbee_saved_password');
                    Cookies.remove('posbee_remembered_mobile');
                }
            }
        }
    },
    methods: {
        // 返回输入手机号步骤
        goBackToMobile() {
            this.currentStep = 'mobile';
            this.signType = 'pwd';
            this.password = '';
            this.validateCode = '';
            // 不清空 rememberPassword，因为用户可能只是修改手机号，还会切换回来
            // 只有在账号不一致时才会在 handleNextStep 中处理
        },
        // 返回登录步骤
        goBackToLogin() {
            this.currentStep = 'login';
            this.passwordForm.newPassword = '';
            this.passwordForm.confirmPassword = '';
        },
        // 下一步：检查是否首次登录
        async handleNextStep() {
            this.$refs.mobileForm.validate().then(async (success) => {
                if (success) {
                    this.checkingMobile = true;
                    try {
                        // 调用接口检查是否有密码（判断是否首次登录）
                        // hasPassword 为 false 表示没有密码（首次登录），hasPassword 为 true 表示有密码（非首次登录）
                        let mobile = this.mobileForm.mobile?.trim()?.replace(/[^\d]/g, '');
                        const hasPassword = await check_has_password({ mobile });
                        this.isFirstLogin = !hasPassword;

                        // 更新 mobile 变量（用于后续登录）
                        this.mobile = this.mobileForm.mobile;

                        // 获取当前记住密码的账号
                        const rememberedMobile = Cookies.get('posbee_remembered_mobile');

                        // 如果是首次登录，默认显示验证码登录
                        if (this.isFirstLogin) {
                            this.signType = 'validateCode';
                            // 首次登录不加载密码
                            this.password = '';
                            this.rememberPassword = false;
                        } else {
                            this.signType = 'pwd';
                            // 如果当前账号是记住的账号，则自动填充密码
                            if (rememberedMobile === this.mobile) {
                                const savedPassword = Cookies.get('posbee_saved_password');
                                if (savedPassword) {
                                    this.password = savedPassword;
                                    this.rememberPassword = true;
                                } else {
                                    this.password = '';
                                    this.rememberPassword = false;
                                }
                            } else {
                                // 账号不一致，清空密码和记住密码状态
                                // 注意：不清除旧账号的 cookie 记录，因为用户可能还会切换回来
                                this.password = '';
                                this.rememberPassword = false;
                            }
                        }

                        this.currentStep = 'login';
                    } catch (error) {
                        console.error('检查手机号失败:', error);
                    } finally {
                        this.checkingMobile = false;
                    }
                }
            });
        },
        // 登录
        handleLogin() {
            this.$refs.loginForm.validate().then((success) => {
                if (success) {
                    this.logging = true;
                    //登录的时候清除掉免密登录的信息，保证是账号密码登录
                    this.$store.commit('user/UPDATE_VISIT_TOKEN', null);

                    if (this.signType === 'pwd') {
                        // 密码登录
                        pwd_login({
                            mobile: this.mobile,
                            password: md5(this.password + process.env.VUE_APP_PSW_KEY)
                        })
                            .then(async (userData) => {
                                // 如果是首次登录，跳转到设置密码页面
                                if (this.isFirstLogin) {
                                    this.currentStep = 'setPassword';
                                    this.logging = false;
                                    return;
                                }

                                // 非首次登录，继续原有流程
                                // 处理记住密码（只存储当前账号）
                                if (this.rememberPassword) {
                                    // 清除旧账号的记录（如果有）
                                    const oldRememberedMobile = Cookies.get('posbee_remembered_mobile');
                                    if (oldRememberedMobile && oldRememberedMobile !== this.mobile) {
                                        Cookies.remove('posbee_saved_password');
                                    }
                                    // 保存当前账号的密码和账号
                                    Cookies.set('posbee_saved_password', this.password, { expires: 365 }); // 保存1年
                                    Cookies.set('posbee_remembered_mobile', this.mobile, { expires: 365 });
                                } else {
                                    // 取消记住密码，清除所有记录
                                    Cookies.remove('posbee_saved_password');
                                    Cookies.remove('posbee_remembered_mobile');
                                }
                                await this.handleLoginSuccess(userData);
                            })
                            .catch((err) => {
                                this.$refs.loginForm.setErrors(`${err}`);
                            })
                            .finally(() => {
                                this.logging = false;
                            });
                    } else if (this.signType === 'validateCode') {
                        // 验证码登录
                        validate_code_login({
                            mobile: this.mobile,
                            ver: this.validateCode
                        })
                            .then(async (userData) => {
                                // 如果是首次登录，跳转到设置密码页面
                                if (this.isFirstLogin) {
                                    this.currentStep = 'setPassword';
                                    this.logging = false;
                                    return;
                                }

                                // 非首次登录，继续原有流程
                                await this.handleLoginSuccess(userData);
                            })
                            .catch((err) => {
                                this.$refs.loginForm.setErrors(`${err}`);
                            })
                            .finally(() => {
                                this.logging = false;
                            });
                    }

                    if (this.status) {
                        Cookies.set('posbee_login_mobile', this.mobile, { expires: 365 });
                    } else {
                        Cookies.remove('posbee_login_mobile');
                    }
                }
            });
        },
        // 设置密码并登录
        async handleSetPassword() {
            // 提交锁：防止连续点击触发重复请求
            if (this.settingPassword) return;
            // 手动验证密码格式
            if (!this.passwordForm.newPassword) {
                this.$message.error(this.$t('passwordRequired'));
                return;
            }
            if (this.passwordForm.newPassword !== this.passwordForm.confirmPassword) {
                this.$message.error(this.$t('passwordNotMatch'));
                return;
            }

            this.$refs.passwordForm.validate().then(async (success) => {
                if (success) {
                    this.settingPassword = true;
                    try {
                        // 调用接口设置密码
                        await set_password({
                            mobile: this.mobile,
                            password: md5(this.passwordForm.newPassword + process.env.VUE_APP_PSW_KEY)
                        });

                        // 设置密码成功后，使用新密码登录
                        const userData = await pwd_login({
                            mobile: this.mobile,
                            password: md5(this.passwordForm.newPassword + process.env.VUE_APP_PSW_KEY)
                        });

                        const loginSuccess = await this.handleLoginSuccess(userData);
                        // 首次登录设置密码后，如无登录权限则回到步骤一重新输入手机号
                        if (!loginSuccess) {
                            this.goBackToMobile();
                        }
                    } catch (error) {
                        console.error('设置密码失败:', error);
                    } finally {
                        this.settingPassword = false;
                    }
                }
            });
        },
        // 登录成功后的处理
        async handleLoginSuccess(userData) {
            this.$store.commit('user/UPDATE_USERINFO', userData);

            // 预加载商家后台权限字典（供 checkPermission 使用）
            this.$store.dispatch('user/getPermissionList', 'MERCHANT_MANAGE_POWER');

            // 先拉取门店列表并基于门店数量做路由分发
            const { totalMerchants, stopLoginFlow } = await this.getMerchantStoreList(userData);
            if (stopLoginFlow) {
                return false;
            }

            // 优先处理外部传入的跳转 path（比如从某些深链进入）
            let path = this.$route.query.path;
            if (path) {
                this.$router.push({ path: `/${path}`, replace: true });
                return true;
            }

            // 使用统一的分发逻辑
            await this.handlePostLoginRedirect(totalMerchants);
            return true;
        },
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
            })
                .then(async () => {
                    this.startCountdown();
                })
                .catch((err) => {
                    console.error('发送验证码失败:', err);
                });
        },
        // 切换新密码显示
        toggleNewPasswordVisibility() {
            this.newPasswordFieldType = this.newPasswordFieldType === 'password' ? 'text' : 'password';
        },
        // 切换确认密码显示
        toggleConfirmPasswordVisibility() {
            this.confirmPasswordFieldType = this.confirmPasswordFieldType === 'password' ? 'text' : 'password';
        },
        // 先判断merchant有没有数据，没有再判断是不是员工账号
        // 返回组织列表，门店总数统一按 get_merchant_list（level0）接口口径计算
        async getMerchantStoreList(userData) {
            const rawOrganizationList = await get_merchant_list();
            if (!rawOrganizationList || rawOrganizationList.length === 0) {
                this.$store.commit('user/UPDATE_ORGANIZATION_LIST', []);
                this.$store.commit('user/UPDATE_OHTER_MERCHANT_LIST', []);
                this.$store.commit('user/UPDATE_CURRENT_ORGANIZATION', null);
                this.$router.replace({ name: 'apps-merchant-add' });
                return {
                    organizationList: [],
                    otherMerchantList: [],
                    totalMerchants: 0,
                    stopLoginFlow: true
                };
            }

            // 仅保留全平台登录权限（loginType = 2）的门店
            const organizationList = this.filterLoginTypeOrganizations(rawOrganizationList);

            this.$store.commit('user/UPDATE_ORGANIZATION_LIST', organizationList);

            // 原始列表有数据，但过滤后无可登录门店：提示暂无登录权限
            if (organizationList.length === 0) {
                this.$message.error(this.$t('currentNoSetPermission'));
                this.$store.commit('user/UPDATE_USERINFO', {});
                this.$store.commit('user/UPDATE_ORGANIZATION_LIST', []);
                this.$store.commit('user/UPDATE_OHTER_MERCHANT_LIST', []);
                this.$store.commit('user/UPDATE_CURRENT_ORGANIZATION', null);
                return {
                    organizationList: [],
                    otherMerchantList: [],
                    totalMerchants: 0,
                    stopLoginFlow: true
                };
            }

            // 如果 userData.merchantId 为空，从 organizationList 的第一个 merchant 中获取 merchantId
            if (!userData.merchantId && organizationList && organizationList.length > 0) {
                for (const org of organizationList) {
                    if (org.merchantList && org.merchantList.length > 0) {
                        const firstMerchantId = org.merchantList[0].merchantId;
                        // 更新 userInfo 中的 merchantId
                        this.$store.commit('user/UPDATE_USERINFO', { merchantId: firstMerchantId });
                        userData.merchantId = firstMerchantId;
                        break;
                    }
                }
            }

            const org = organizationList.find((org) => org.merchantList.some((mer) => mer.merchantId === userData.merchantId));
            this.$store.commit('user/UPDATE_CURRENT_ORGANIZATION', org);
            const otherMerchant = await get_other_store_list();
            this.$store.commit('user/UPDATE_OHTER_MERCHANT_LIST', otherMerchant);
            // 登录跳转逻辑只看 level0 接口返回的组织门店，并按 merchantId 去重
            const merchantIdSet = new Set();
            organizationList.forEach((item) => {
                (item.merchantList || []).forEach((mer) => {
                    if (mer && mer.merchantId) {
                        merchantIdSet.add(String(mer.merchantId));
                    }
                });
            });
            const totalMerchants = merchantIdSet.size;

            // 如果一个门店也没有，跳到新增门店页面
            if (totalMerchants === 0) {
                this.$router.replace({ name: 'apps-merchant-add' });
            }

            return {
                organizationList,
                otherMerchantList: otherMerchant,
                totalMerchants,
                stopLoginFlow: false
            };
        },
        async handlePostLoginRedirect(totalMerchants) {
            // 根据门店数量决定跳转：
            // 0 -> apps-merchant-add（已在 getMerchantStoreList 中处理）
            // 1 -> 单店首页 (home)
            // >1 -> 集团首页 (group-home)
            if (totalMerchants === 1) {
                this.$router.replace({ name: 'home' });
                return;
            }

            if (totalMerchants > 1) {
                // 多店：进入集团首页
                this.$router.replace({ name: 'group-home' });
                return;
            }

            // 兜底：如果用户之前有预设跳转，则跳回去，否则回到首页
            let curr = store.state.user.preRoute;
            if (!curr) {
                this.$router.replace('/');
            } else {
                this.$router.push({ path: curr, replace: true });
            }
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

.mobile-display-wrapper {
    background-color: #f1f0ff;
    border-radius: 4px;
    padding: 0.75rem 1rem;
}

// 记住密码和忘记密码样式
.remember-password-checkbox {
    margin-bottom: 0;
    ::v-deep .custom-control-label {
        font-size: 14px;
        color: #333;
        padding-left: 0.5rem;
    }
}

.forgot-password-link {
    color: #7367f0;
    font-size: 14px;
    text-decoration: none;
    &:hover {
        color: #5e50ee;
        text-decoration: none;
    }
}

// 右侧内容整体上移（适度调整）
.auth-content-wrapper {
    padding-top: 180px;
}
</style>
