<template>
    <div class="login">
        <!-- <NavBar></NavBar>
        <div class="login--logoWrp">
            <img class="logo" src="../../assets/images/login/icon_logo.svg" alt="logo icon" />
            <span class="title">{{ $t('welcomeToPOSBEE') }}</span>
        </div> -->
        <div class="login--navbar">
            <img class="closeImg" src="@/assets/images/common/turn-left.png" alt="address" @click="goBackFun" />
            <span class="changeIt" v-if="step == 2" @click="loginTypeFun">{{ isPasswordLogin ? $t('useCode') : $t('usePassword') }}</span>
        </div>
        <div class="login--content">
            <VeeForm ref="loginForm" as="div" :validation-schema="schema">
            <!-- 手机号 -->
            <div class="step1" v-show="step == 1">
                <div class="stepTitle">{{ $t('whatYourNumber') }}</div>
                <div class="stepInput">
                    <VeeField name="mobile" v-model="form.mobile" v-slot="{}">
                        <Mobile
                            ref="PMobileInput"
                            class="mobile-field"
                            v-model="form.mobile"
                            :placeholder="$t('newPhoneNumber')"
                            :classStyle="{ width: '100%' }"
                            :containerStyle="mobileContainerStyle"
                            :inputStyle="inputStyle"
                            :showBorder="false"
                        />
                    </VeeField>
                </div>
                <button type="button" class="stepBtn" :class="{ active: form.mobile.length > 9 }" @click="clickLogin">{{ $t('nextStep') }}</button>
            </div>
            <!-- code -->
            <div v-show="step == 2">
                <div class="step2_1" v-if="!isPasswordLogin">
                    <div class="stepTitle">{{ $t('whatYouCode') }}</div>
                    <VeeField name="ver" v-model="form.ver" v-slot="{}">
                        <div class="codeInput" @click="focusCodeInput">
                            <div class="custom-code-input">
                                <div v-for="(item, index) in codeArray" :key="index" class="code-item" :class="{ actives: currentIndex === index }">
                                    <span class="code-text">{{ item }}</span>
                                </div>
                            </div>
                            <input
                                ref="codeInput"
                                v-model="form.ver"
                                class="hidden-input"
                                type="text"
                                maxlength="6"
                                autocomplete="one-time-code"
                                inputmode="numeric"
                                @input="handleCodeInput"
                                @focus="handleCodeFocus"
                                @blur="handleCodeBlur"
                            />
                        </div>
                    </VeeField>
                    <div class="code-explain">
                        <span>{{ $t('sendACode', { xxx: form.mobile }) }}</span>
                        <span @click="resendCode" :class="availableTime ? 'isSend' : 'resent'">{{ availableTime ? $t('resendCodeTime', { xxx: availableTime }) : $t('ResentCode') }}</span>
                    </div>
                    <button type="button" class="stepBtn" :class="{ active: form.ver.length > 5 }" @click="clickLogin">{{ $t('nextStep') }}</button>
                </div>
                <!-- password -->
                <div class="step2_2" v-else>
                    <div class="stepTitle">{{ $t('inputPwd') }}</div>
                    <!-- <div class="stepInput">
                        <input :type="showPsw ? 'password' : 'text'" v-model="form.password" style="text-align: left;flex:1" />
                        <img @click="showPsw = !showPsw" class="image" :src="pswImg" alt="password" />
                    </div> -->
                    <VeeField name="password" v-model="form.password" v-slot="{}">
                        <div class="stepInput psw-row">
                            <input :type="showPsw ? 'text' : 'password'" v-model="form.password" class="psw-field" :placeholder="$t('inputPwd')" />
                            <button type="button" class="psw-toggle" @click="showPsw = !showPsw" :aria-label="$t('inputPwd')">
                                <img class="closeImg" :src="pswImg" alt="" />
                            </button>
                        </div>
                    </VeeField>
                    <button type="button" class="stepBtn" :class="{ active: form.password.length > 0 }" @click="clickLogin">{{ $t('nextStep') }}</button>
                </div>
            </div>
            </VeeForm>
        </div>
    </div>
</template>

<script>
import { get_mobile_code } from '@/api/modules/common.js';
import { user_login, get_user_detail, sms_login } from '@/api/modules/login.js';
import md5 from 'js-md5';
import { showLoadingToast, closeToast } from 'vant';
import eyeFillImg from '@/assets/images/common/eye_fill1.png';
import eyeOffImg from '@/assets/images/common/eye_off3.png';
import { useMainStore } from '@/store'
import { useAddressStore } from '@/store/address'
import { yup, toTypedSchema } from '@/utils/formValidation.js'
import Mobile from '@/components/MyInput/Mobile.vue'
export default {
    components: {
        Mobile
    },
    data() {
        return {
            //是否是账号密码登录
            isPasswordLogin: false,
            form: {
                mobile: '',
                password: '',
                ver: ''
            },
            jumpType: '',
            inputStyle: {
                fontSize: '18px'
            },
            mobileContainerStyle: {
                border: 0,
                padding: 0
            },
            showPsw: false,
            step: 1,
            availableTime: 0,
            //上一次输入的手机号
            lastPhone: null,
            // 验证码相关
            currentIndex: 0,
            codeArray: ['', '', '', '', '', '']
        };
    },
    computed: {
        mId() { return useMainStore().mId },
        cart() { return useMainStore().cart },
        loginType() {
            return this.isPasswordLogin ? this.$t('verificationLogin') : this.$t('accountLogin');
        },
        pswImg() {
            return this.showPsw ? eyeFillImg : eyeOffImg;
        },
        schema() {
            const base = { mobile: yup.string().required(this.$t('inputPhoneNumber')) };
            if (this.isPasswordLogin) {
                base.password = yup.string().required(this.$t('passwordRuleViolation'));
            } else {
                base.ver = yup.string().required(this.$t('enterVerificationCode'));
            }
            return toTypedSchema(yup.object(base));
        }
    },

    mounted() {
        const o = this.$route.query;
        this.jumpType = o.type;
        this.$nextTick(() => {
            if (this.$refs.codeInput) {
                this.updateCodeArray(this.form.ver);
            }
        });
    },
    methods: {
        setIsLogin(...args) { return useMainStore().setIsLogin(...args) },
        getUserDetail(...args) { return useMainStore().getUserDetail(...args) },
        postCart(...args) { return useMainStore().postCart(...args) },
        getAddressList(...args) { return useAddressStore().getAddressList(...args) },
        getDeliveryAddress(...args) { return useAddressStore().getDeliveryAddress(...args) },
        // 验证码输入处理
        handleCodeInput(e) {
            const value = e.target.value.replace(/\D/g, ''); // 只保留数字
            this.form.ver = value;
            this.updateCodeArray(value);
            this.currentIndex = Math.min(value.length, 5);
        },
        // 更新验证码数组
        updateCodeArray(value) {
            this.codeArray = ['', '', '', '', '', ''];
            for (let i = 0; i < value.length && i < 6; i++) {
                this.codeArray[i] = value[i];
            }
        },
        // 输入框获得焦点
        handleCodeFocus() {
            this.currentIndex = Math.min(this.form.ver.length, 5);
        },
        // 输入框失去焦点
        handleCodeBlur() {
            this.currentIndex = -1;
        },
        // 聚焦到验证码输入框
        focusCodeInput() {
            this.$nextTick(() => {
                if (this.$refs.codeInput) {
                    this.$refs.codeInput.focus();
                }
            });
        },
        // 登录按钮点击触发
        async clickLogin() {
            if (
                this.form.mobile.trim() === '' ||
                this.form.mobile.length != 10 ||
                (this.step == 2 && !this.isPasswordLogin && this.form.ver.length != 6) ||
                (this.step == 2 && this.isPasswordLogin && this.form.password.trim() === '')
            ) {
                return;
            }

            if (this.step == 1) {
                // 只有在验证码登录且手机号发生变化时才发送验证码
                if (!this.isPasswordLogin && this.lastPhone !== this.form.mobile) {
                    this.lastPhone = this.form.mobile;
                    clearInterval(this.timer);
                    this.availableTime = 0;
                    this.resendCode();
                } else {
                    this.step = 2;
                }
                return;
            }

            this.$gtagFun('type_LoginSubmit');
            const { valid, errors } = await this.$refs.loginForm.validate();
            if (!valid) {
                this.$toast(Object.values(errors)[0]);
                return;
            }
            // 判断当前是密码登录还是验证码登录
            this.isPasswordLogin ? this.userLogin() : this.smsLogin();
        },
        toRegisterPage() {
            this.$router.push('/pos/register/index');
        },
        loginTypeFun() {
            this.isPasswordLogin = !this.isPasswordLogin;
            // 切换到验证码登录自动触发发送验证码
            // if (!this.isPasswordLogin && this.form.mobile !== '') this.$refs['verCode'].sendVerCodeFun();
        },
        toResetPage() {
            this.$gtagFun('type_LoginToForgetPwd');
            this.$router.push('/pos/resetPsw/index');
        },
        clickVerCode() {
            const { mobile } = this.form;
            this.getMobileCode(mobile);
        },
        /** 密码登录 */
        async userLogin() {
            showLoadingToast({ message: this.$t('loading'), forbidClick: true, duration: 0 });
            const res = await user_login({
                mobile: this.form.mobile,
                password: md5(this.form.password),
                mid: this.mId
            }).finally(() => {
                closeToast();
            });
            if (res.code === '200') {
                localStorage.setItem('token', res.data.token);
                this.depositVuex();
                setTimeout(() => {
                    // this.historyBack();
                    this.$router.back();
                }, 100);
            }
        },
        /** 验证码登录 */
        async smsLogin() {
            showLoadingToast({ message: this.$t('loading'), forbidClick: true, duration: 0 });
            const res = await sms_login({
                mobile: this.form.mobile,
                ver: this.form.ver,
                mid: this.mId
            }).finally(() => {
                closeToast();
            });
            if (res.code === '200') {
                localStorage.setItem('token', res.data.token);
                this.depositVuex();
                // if (res.data.replenish) {
                //     this.$router.push('/pos/info/index');
                //     return;
                // }
                setTimeout(() => {
                    // this.historyBack();
                    this.$router.back();
                }, 100);
            }
        },
        /** 获取验证码 */
        async getMobileCode(mobile) {
            showLoadingToast({ message: this.$t('loading'), forbidClick: true, duration: 0 });
            const res = await get_mobile_code(mobile).finally(() => {
                closeToast();
            });
            if (res.code === '200') {
                this.$toast(this.$t('codeSent'));
                this.step = 2;
            } else {
                this.lastPhone = null;
            }
        },
        // 登录成功需要将数据存入到vuex中的函数
        depositVuex() {
            this.setIsLogin(true);
            this.getUserDetail();
            if (this.cart.length) {
                this.postCart(this.cart);
            }
            this.getDeliveryAddress();
            this.getAddressList();
        },
        goBackFun() {
            if (this.step == 2) {
                this.step = 1;

                return;
            }
            // this.historyBack();
            this.$router.back();
        },
        //重发验证码
        resendCode() {
            if (this.availableTime > 0) {
                return;
            }
            this.getMobileCode(this.form.mobile);
            this.availableTime = 60;
            this.timer = setInterval(() => {
                this.availableTime--;
                if (this.availableTime <= 0) {
                    clearInterval(this.timer);
                }
            }, 1000);
        }
    }
};
</script>

<style lang="scss" scoped>
@media screen and (min-width: 600px) {
    .code-item {
        width: 55px !important;
        height: 60px !important;
        margin-right: 20px;
        border-radius: 10px;
    }

    .code-text {
        font-size: 20px !important;
    }

    .custom-code-input {
        gap: 20px;
    }
}

@media screen and (max-width: 600px) {
    .code-item {
        width: 40px !important;
        height: 45px !important;
        margin-right: 10px !important;
        border-radius: 10px;
    }

    .custom-code-input {
        gap: 10px;
    }
}

.login {
    width: 100%;
    padding-bottom: 57.5px;
    min-height: 100vh;

    &--navbar {
        display: flex;
        padding: 15px;
        line-height: 25.2px;
        font-size: 18px;
        font-weight: 500;
        justify-content: space-between;

        .icon {
            margin-right: 5px;
        }

        .changeIt {
            color: #7469f4;
            font-size: 14px;
        }
    }

    &--content {
        text-align: center;
        padding: 65.5px 20px 0 20px;

        .stepTitle {
            color: #333333;
            font-weight: 600;
            font-size: 25px;
        }

        .stepInput {
            border: 0.5px solid #d3d3d3;
            border-radius: 10px;
            padding: 15px;
            margin-top: 25px;
            display: flex;
            justify-content: space-between;

            .mobile-field {
                width: 100%;
                background: transparent;
                margin: 0;
                padding: 0;
            }

            .image {
                width: 24px;
            }
        }

        .codeInput {
            display: flex;
            justify-content: center;
            margin-top: 25px;
            position: relative;
        }

        .custom-code-input {
            display: flex;
            justify-content: center;
            gap: 10px;
        }

        .code-item {
            width: 40px;
            height: 45px;
            border: 1px solid #a8a1ff;
            border-radius: 10px;
            display: flex;
            align-items: center;
            justify-content: center;
            background-color: #fff;
            transition: all 0.3s ease;
            position: relative;
        }

        .code-item.actives {
            border-color: #7469f4;
            box-shadow: 0 0 0 1px rgba(116, 105, 244, 0.2);
        }

        .code-text {
            font-size: 13.5px;
            color: #7469f4;
            font-weight: 600;
        }

        .hidden-input {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            opacity: 0;
            border: none;
            outline: none;
            background: transparent;
            font-size: 0;
            z-index: 10;
        }

        .code-explain {
            font-size: 14px;
            color: #999;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            margin-top: 25px;
            font-weight: 600;
            font-size: 16px;

            margin-top: 5px;

            .resent {
                color: #7469f4;
            }

            .isSend {
                color: #666666;
            }
        }

        .stepBtn {
            width: 100%;
            max-width: 100%;
            border: none;
            cursor: pointer;
            border-radius: 30px;
            color: #fff;
            background-color: #8c8c8c;
            margin-top: 150px;
            padding: 14px 20px;
            font-size: 18px;
            font-weight: 400;
        }

        .psw-row {
            margin-top: 25px;
            align-items: center;
        }

        .psw-field {
            flex: 1;
            font-size: 18px;
            font-weight: 600;
            color: #000;
            background: transparent;
        }

        .psw-toggle {
            flex-shrink: 0;
            border: none;
            padding: 0;
            margin: 0;
            background: transparent;
            cursor: pointer;
            display: flex;
            align-items: center;
        }
    }
}

.active {
    background-color: #7469f4 !important;
}

.mt-32 {
    margin-top: 10px;
}

.closeImg {
    width: 24px;
    height: 24px;
}

</style>
