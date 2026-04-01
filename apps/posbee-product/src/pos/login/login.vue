<template>
    <div class="login">
        <!-- <NavBar></NavBar>
        <div class="login--logoWrp">
            <img class="logo" src="../../assets/images/login/icon_logo.svg" alt="logo icon" />
            <span class="title">{{ $t('welcomeToPOSBEE') }}</span>
        </div> -->
        <div class="login--navbar">
            <img class="closeImg" src="@/assets/images/common/icon_modal_close2.png" alt="address" @click="goBackFun" />
            <div>{{ $t('login') }}</div>
        </div>
        <div class="line"></div>
        <div class="login--contentWrp">
            <VeeForm ref="loginForm" as="div" :validation-schema="schema">
                <VeeField name="mobile" v-model="form.mobile" v-slot="{}">
                    <MyInput :label="$t('phoneNumber')" mode="mobile" v-model="form.mobile"></MyInput>
                </VeeField>
                <VeeField v-if="isPasswordLogin" name="password" v-model="form.password" v-slot="{}" class="mt-32">
                    <MyInput :label="$t('password')" mode="password" v-model="form.password"></MyInput>
                </VeeField>
                <VeeField v-if="!isPasswordLogin" name="ver" v-model="form.ver" v-slot="{}" class="mt-32">
                    <MyInput :label="$t('verificationCode')" mode="verCode" ref="verCode" v-model="form.ver" @clickVerCode="clickVerCode"></MyInput>
                </VeeField>
            </VeeForm>
            <div class="login--contentWrp--forgetPsw">
                <a href="javascript:void(0);" role="button" class="text blue" @click="loginTypeFun">{{ loginType }}</a>
                <a href="javascript:void(0);" role="button" class="text" v-show="isPasswordLogin" @click="toResetPage">{{ $t('forgotPassword') }}</a>
            </div>
            <u-button class="login--contentWrp-loginBtn" @click="clickLogin">
                <a href="javascript:void(0);" aria-label="login" role="button" class="text">
                    {{ $t('login') }}
                </a>
            </u-button>
            <u-button class="login--contentWrp-registerBtn" @click="toRegisterPage">
                <a href="javascript:void(0);" aria-label="login" role="button">
                    {{ $t('register') }}
                </a>
            </u-button>
            <!-- <div class="login--contentWrp--loginMode">
                <a href="javascript:void(0);" role="button" class="text danger" @click="loginTypeFun">{{ loginType }}</a>
            </div> -->
            <Clause class="footer"></Clause>
        </div>
    </div>
</template>

<script>
import { get_mobile_code } from '@/api/modules/common.js';
import { user_login, get_user_detail, sms_login } from '@/api/modules/login.js';
import md5 from 'js-md5';
import { yup, toTypedSchema } from '@/utils/formValidation.js';
import { useMainStore } from '@/store'
import { useAddressStore } from '@/store/address'
import { showLoadingToast, closeToast } from 'vant'
export default {
    data() {
        return {
            //是否是账号密码登录
            isPasswordLogin: true,
            form: {
                mobile: '',
                password: '',
                ver: ''
            },
            jumpType: ''
        };
    },
    computed: {
        mId() { return useMainStore().mId },
        cart() { return useMainStore().cart },
        loginType() {
            return this.isPasswordLogin ? this.$t('verificationLogin') : this.$t('accountLogin');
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
    },
    methods: {
        setIsLogin(...args) { return useMainStore().setIsLogin(...args) },
        getUserDetail(...args) { return useMainStore().getUserDetail(...args) },
        postCart(...args) { return useMainStore().postCart(...args) },
        getAddressList(...args) { return useAddressStore().getAddressList(...args) },
        getDeliveryAddress(...args) { return useAddressStore().getDeliveryAddress(...args) },
        // 登录按钮点击触发
        async clickLogin() {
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
                // this.historyBack();
                this.$router.back();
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
                if (res.data.replenish) {
                    this.$router.push('/pos/info/index');
                    return;
                }
                // this.historyBack();
                this.$router.back();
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
            // this.historyBack();
            this.$router.back();
        }
    }
};
</script>

<style lang="scss" scoped>
.login {
    width: 100%;
    padding-bottom: 57.5px;
    min-height: 100vh;
    &--navbar {
        display: flex;
        padding: 15px 0 0 15px;
        line-height: 25.2px;
        font-size: 18px;
        font-weight: 500;
        .icon {
            margin-right: 5px;
        }
    }

    .line {
        height: 1px;
        width: 100%;
        background-color: #cccccc;
        margin-top: 8px;
    }
    &--logoWrp {
        width: inherit;
        display: flex;
        flex-direction: column;
        align-items: center;

        .logo {
            width: 68px;
            height: 62px;
            margin-top: 16px;
            margin-left: auto;
            margin-right: auto;
        }

        .title {
            color: #333333;
            font-size: 20px;
            font-weight: bold;
            line-height: 24px;
            margin-top: 12px;
        }
    }

    &--contentWrp {
        width: inherit;
        padding: 0 16px;
        box-sizing: border-box;
        margin-top: 17.8px;

        &--forgetPsw {
            width: inherit;
            display: flex;
            justify-content: space-between;
            margin-top: 8px;

            .text {
                font-size: 13px;
                font-weight: 400;
                color: #ff3a3a;
                line-height: 18px;
                // text-decoration: underline;
            }

            .blue {
                color: #7469f4;
            }
        }

        &-loginBtn {
            width: 100%;
            height: 56px;
            border-radius: 28px;
            background-color: #7469f4;
            margin-top: 32px;
            border: 0.5px solid #7469f4;
            .text {
                color: #ffffff;
                font-size: 18px;
                font-weight: 500;
            }
        }

        &-registerBtn {
            width: 100%;
            height: 56px;
            border-radius: 28px;
            font-size: 18px;
            margin-top: 16px;
            border: 0.5px solid #7469f4;
            color: #7469f4;
            font-weight: bold;
            a {
                color: #7469f4;
            }
        }

        &--loginMode {
            width: 100%;
            text-align: center;
            margin-top: 16px;
            margin-bottom: 79px;

            .text {
                font-size: 13px;
                color: #333333;
                font-weight: 400;
                line-height: 18px;
            }

            .danger {
                color: #ff3a3a;
                margin-left: 5px;
            }
        }
    }
    .footer {
        position: fixed;
        bottom: 20px;
        width: 92%;
        max-width: 800px;
    }
}

.mt-32 {
    margin-top: 10px;
}

.closeImg {
    width: 24px;
    height: 24px;
}
</style>
