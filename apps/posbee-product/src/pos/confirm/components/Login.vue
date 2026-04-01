<template>
    <div class="loginWrp" :class="{ isLogin: isLogin || mode == 2 }">
        <!-- 登录方式 -->
        <div>
            <div class="modeWrp" v-if="mode === 1">
                <div class="modeWrp-loginBtn" @click="toLoginPage('login')">
                    <img class="iconNext" src="@/assets/images/login/user_nomargin.png" alt="next icon" />
                    <span class="text">
                        {{ $t('loginNow') }}
                    </span>
                </div>
                <div class="modeWrp-touristBtn" @click="visitorBuy" v-if="touristOrderEnable === 1">
                    <span class="text">{{ $t('guestPurchase') }}</span>
                </div>
            </div>

            <div class="touristWrp" v-if="mode === 2 && !isLogin">
                <div class="touristWrp--promptWrp">
                    <div class="touristWrp--promptWrp--textWrp">
                        <!-- <img class="image" src="../../../assets/images/confirm/icon_gift_box.png" alt="user icon" /> -->
                        <div class="text">{{ $t('memberLoginBenefits') }}</div>
                    </div>
                    <button type="button" class="touristWrp--promptWrp-btn" @click="toLoginPage('tologin')">{{ $t('goToLogin') }}</button>
                </div>
            </div>
            <MealChoiceButton :class="[isLogin || (mode === 2 && !isLogin) ? 'noPadding' : 'MealBtn']" @click="toRepast" />

            <!-- 游客模式(自提) -->
            <div class="touristWrp" v-if="mode === 2">
                <!-- <div class="touristWrp--promptWrp" v-if="!isLogin">
                <div class="touristWrp--promptWrp--textWrp">
                    <img class="image" src="../../../assets/images/confirm/icon_gift_box.png" alt="user icon" />
                    <div class="text">{{ $t('memberLoginBenefits') }}</div>
                </div>
                <button type="button" class="touristWrp--promptWrp-btn" @click="toLoginPage('tologin')">{{ $t('goToLogin') }}</button>
            </div> -->
                <!-- 外卖区域 -->
                <div class="takeout--container" v-if="orderMode === 2">
                    <div class="takeout--section" v-if="deliveryAddress.mapDetail">
                        <Liner class="liner" />
                        <div class="wrapper" role="button" @click="toAdders('edit')">
                            <div>
                                <div class="address u-line-2">
                                    {{ deliveryAddress.mapDetail + deliveryAddress.floor + deliveryAddress.buildingName }}
                                </div>
                                <div class="info u-line-2">{{ deliveryAddress.consigneeName }} +1{{ phoneFormat(deliveryAddress.consigneeMobile) }}</div>
                            </div>
                            <img class="image" src="@/assets/images/common/icon_right.png" />
                        </div>
                        <!-- <MyInput
						v-if="!isLogin"
						:label="$t('verificationCode')"
						mode="verCode"
						v-model="form.verifyCode"
						@clickVerCode="clickVerCode">
					</MyInput> -->
                    </div>
                    <div class="takeout--content" v-else>
                        <img class="image" src="@/assets/images/address/icon_lack.png" />
                        <div class="text">{{ $t('noShippingAddress') }}</div>
                        <div class="botton" @click="toAdders">+ {{ $t('goToAdd') }}</div>
                        <div class="text">{{ $t('noShippingAddress') }}</div>
                        <div class="botton" @click="toAdders('add')">+ {{ $t('goToAdd') }}</div>
                    </div>
                </div>
                <!-- 自提联系方式区域 -->
                <div class="touristWrp--formWrp" v-else>
                    <Liner class="liner" />
                    <VeeForm ref="userForm" as="div" class="confirm-login-form" :validation-schema="schema">
                        <VeeField name="username" v-model="form.username" v-slot="{ errorMessage }">
                            <div class="confirm-login-field">
                                <MyInput :label="$t('confirmname')" mode="username" :placeholder="$t('confirmname')" v-model="form.username" />
                                <p v-if="errorMessage" class="form-field__error">{{ errorMessage }}</p>
                            </div>
                        </VeeField>
                        <VeeField name="mobile" v-model="form.mobile" v-slot="{ errorMessage }">
                            <div class="confirm-login-field confirm-login-field--spaced">
                                <MyInput :label="$t('phoneNumber')" mode="mobile" v-model="form.mobile" />
                                <p v-if="errorMessage" class="form-field__error">{{ errorMessage }}</p>
                            </div>
                        </VeeField>
                    </VeeForm>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import { get_mobile_code } from '@/api/modules/common.js';
import { get_order_setting } from '@/api/modules/order.js';

import MealChoiceButton from './MealChoiceButton.vue';
import MyInput from '@/components/MyInput/MyInput.vue';
import Liner from '@/components/Liner/Liner.vue';
import { phoneFormat } from '@/utils/index.js';
import { useMainStore } from '@/store'
import { useLanguageStore } from '@/store/language'
import { useGlobalStore } from '@/store/global'
import { useAddressStore } from '@/store/address'
import { yup, toTypedSchema, usernameField } from '@/utils/formValidation.js'
export default {
    components: {
        MealChoiceButton,
        MyInput,
        Liner
    },
    props: {
        user: {
            type: Object,
            default: () => {
                return {};
            }
        },
        deliveryAddress: {
            type: Object,
            default: () => {
                return {};
            }
        }
    },
    data() {
        return {
            mode: 1,
            schema: toTypedSchema(
                yup.object({
                    username: usernameField(this.$t('enterRecipient'), this.$t('invalidUsernameCharacters')),
                    mobile: yup.string().required(this.$t('enterPhoneNumber'))
                })
            ),
            form: {
                username: '',
                mobile: ''
            },
            touristOrderEnable: 0
        };
    },
    computed: {
        isLogin() { return useMainStore().isLogin },
        userInfo() { return useMainStore().userInfo },
        merchantInfo() { return useMainStore().merchantInfo },
        seatNum() { return useGlobalStore().seatNum },
        num() { return useGlobalStore().num },
        seatId() { return useGlobalStore().seatId },
        languageDiningList() { return useLanguageStore().languageDiningList },
        merchantDetail() { return useMainStore().merchantDetail },
        orderMode() { return useMainStore().orderMode },
        isAddres() {
            // 登录并且有选中地址
            if (this.deliveryAddress.mapDetail) {
                return true;
            }
            return false;
        }
    },
    watch: {
        // 发生变化触发
        form: {
            handler(newVal, oldVal) {
                // 将输入的值告知父组件通过sync直接修改
                this.$emit('update:user', newVal);
            },
            deep: true,
            immediate: true
        },
        // isLogin(newVal, oldVal) {
        // 	this.mode = 2
        // 	if (!this.form.username && !this.form.mobile) {
        // 		this.form.username = this.userInfo.username
        // 		this.form.mobile = this.userInfo.mobile
        // 	}
        // },
        userInfo: {
            handler(newVal, oldVal) {
                if (newVal && newVal.id) {
                    this.mode = 2;
                    if (this.isLogin && !this.form.username && !this.form.mobile) {
                        this.form.username = this.userInfo.username;
                        this.form.mobile = this.userInfo.mobile;
                    }
                } else {
                    this.mode = 1;
                }
            },
            deep: true
        }
    },
    mounted() {
        if (this.isLogin) {
            this.mode = 2;
            this.form.username = this.userInfo.username;
            this.form.mobile = this.userInfo.mobile;
        }
        if (this.orderMode === 2) {
            this.form.mobile = this.deliveryAddress.consigneeMobile;
            this.form.username = this.deliveryAddress.consigneeName;
        }
        get_order_setting({ merchantId: this.merchantInfo.merchantId }).then(({ data }) => {
            this.touristOrderEnable = data.onlineOrderBaseSettingVO.touristOrderEnable;
        });
    },
    methods: {
        resetUser(...args) { return useMainStore().resetUser(...args) },
        phoneFormat,
        async validate() {
            const { valid, errors } = await this.$refs.userForm.validate();
            if (!valid) {
                const firstError = Object.values(errors)[0];
                throw new Error(firstError);
            }
            return true;
        },
        toLoginPage(param) {
            if (param == 'login') {
                this.$gtagFun('type_ConfirmUserLogin');
            } else if (param == 'tologin') {
                this.$gtagFun('type_ConfirmVisitorLogin');
            }

            this.$router.push({
                path: '/pos/login/index',
                query: {
                    type: 'redirect'
                }
            });
        },
        // 游客购买模式
        visitorBuy() {
            this.mode = 2;
            this.$gtagFun('type_ConfirmVisitorBuy');
        },
        // 点击发送验证码
        async clickVerCode() {
            this.$gtagFun('type_ConfirmVerCode');
            try {
                const res = await get_mobile_code(this.form.mobile);
                if (res.code == 200) {
                    this.$toast(this.$t('codeSent'));
                }
                if (res.code == 500) {
                    this.$toast(res.msg);
                }
            } catch (e) {
                //TODO handle the exception
                console.log('发送失败');
            }
        },
        // 前往地址列表
        toAdders(flag) {
            if (flag === 'add') {
                this.$gtagFun('type_ConfirmToAddAddress');
            } else if (flag === 'edit') {
                this.$gtagFun('type_ConfirmToEditAddress');
            }

            this.$router.push({
                path: '/pos/address/index',
                query: {
                    select: 2
                }
            });
        },
        toRepast() {
            this.$gtagFun('type_ConfirmSelectPickUpTime');
            if (!+this.merchantInfo.orderAheadEnable) {
                return;
            }

            this.$router.push({
                path: '/pos/repast/repast',
                query: {
                    confirm: true
                }
            });
        },
        logOut() {
            this.resetUser();
        }
    }
};
</script>

<style lang="scss" scoped>
.loginWrp {
    margin: 10px 15px;
    box-sizing: border-box;
    border-radius: 15px;

    padding-bottom: 5px;
    .modeWrp {
        width: 100%;
        padding: 28px 0;

        display: flex;
        flex-direction: column;
        align-items: center;

        &-loginBtn {
            margin-bottom: 20px;
            @include flex;
            font-size: 16px;
            background-color: #7469f4;
            padding: 5px 10px;
            border-radius: 30px;
            height: 55px;
            width: 190px;
            .text {
                font-size: 16px;
                font-weight: 500;
                line-height: 22.4px;
                color: #ffffff;
            }
            .iconNext {
                width: 11px;
                height: 13px;
                margin-right: 5px;
            }
        }

        &-touristBtn {
            @include flex;
            font-size: 16px;
            font-weight: 400;
            color: #7469f4;
            border-bottom: 0.5px solid #7469f4;
            .text {
                font-size: 16px;
                font-weight: 400;
                color: #7469f4;
            }

            .iconTourist {
                width: 18px;
                height: 18px;
            }
        }
    }

    .touristWrp {
        width: 100%;
        padding: 15px 11px 10px 11px;
        box-sizing: border-box;

        &--promptWrp {
            height: 36px;

            padding: 0 3px 0 10px;
            box-sizing: border-box;
            background-color: #edebff;
            border-radius: 18px;
            display: flex;
            align-items: center;
            justify-content: space-between;

            &--textWrp {
                display: flex;
                align-items: center;

                .image {
                    width: 12px;
                    height: 12px;
                    margin: 0;
                }

                .text {
                    color: #7469f4;
                    font-size: 12px;
                    font-weight: 400;
                    line-height: 17px;
                    margin-left: 4px;
                }
            }

            &-btn {
                // width: 68px;
                max-width: fit-content;
                padding: 0 12px;
                height: 25px;
                background-color: #7469f4;
                color: #ffffff;
                font-size: 12px;
                border-radius: 14px;
                font-weight: 400;
                margin: 0;
                border: none;
            }
        }

        &--formWrp {
            width: inherit;
            // margin-top: 20px;
            background-color: #fff;
            &-title {
                color: #333333;
                font-size: 12px;
                font-weight: 500;
                line-height: 17px;
                margin-bottom: 8px;
            }
        }
    }
}

.takeout {
    &--container {
        font-size: 12px;
    }

    &--title {
        font-weight: 600;
        color: #333;
    }

    &--content {
        margin-top: 25px;
        display: flex;
        flex-direction: column;
        align-items: center;

        > .image {
            width: 48px;
            height: 48px;
            margin-bottom: 4px;
        }

        > .text {
            margin-bottom: 14px;
            color: #999;
        }

        > .botton {
            color: #ff3a3a;
        }
    }

    &--section > .wrapper {
        margin: 18px 0;
        display: flex;
        align-items: center;
        justify-content: space-between;

        .address {
            margin-bottom: 10px;
            font-size: 16px;
            color: #333;
            font-weight: 500;
        }

        .info {
            font-size: 14px;
            color: #333;
            font-weight: 400;
        }

        > .image {
            width: 16px;
            height: 16px;
        }
    }
}

.u-line-2 {
    overflow-wrap: break-word;
}

.isLogin {
    background-color: #ffffff;
}
.MealBtn {
    background-color: #ffffff;
    border-radius: 15px;
}
.noPadding {
    padding-bottom: 0;
}
.liner {
    width: 100%;
    margin-bottom: 10px;
}
.confirm-login-form {
    width: 100%;
}

.confirm-login-field {
    width: 100%;

    &--spaced {
        margin-top: 14px;
    }
}

.form-field {
    width: 100%;
}

.confirm-login-form :deep(.container--baseWrp input),
.confirm-login-form :deep(.phone-input),
.confirm-login-form :deep(.mobile-input .input) {
    border-radius: 10px;
    box-sizing: border-box;
}
</style>
