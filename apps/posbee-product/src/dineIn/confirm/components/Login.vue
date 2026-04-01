<template>
    <div class="loginWrp">
        <div class="dineOrder">
            <div class="type" @click="back">
                <div class="left">
                    <img class="icon" src="../../../assets/images/common/wait_icon_black.png" />
                    <div class="text">{{ dineInName }}</div>
                </div>
                <div class="right">
                    <div class="text">{{ seatNum }}-{{ num }}{{ $t('people') }}</div>
                    <img class="icon" src="../../../assets/images/common/icon_right.png" />
                </div>
            </div>
            <div class="dineOrder--formWrp">
                <Liner class="liner" />
                <VeeForm v-if="!isVerify" ref="formRef" as="div" :validation-schema="schema" @submit.prevent>
                    <div class="form-item" ref="username">
                        <VeeField name="username" v-model="form.username" v-slot="{}">
                            <NewInput :required="true" :placeholder="$t('confirmname')" placeholderStyle="font-size:13px" v-model="form.username" :showErrorBorder="hasError('username')" />
                        </VeeField>
                    </div>
                    <div class="form-item mt-32" ref="mobile">
                        <VeeField name="mobile" v-model="form.mobile" v-slot="{}">
                            <div class="mobile-input-wrapper" :style="containerStyle">
                                <span :style="labelStyle">*</span>
                                <input type="tel" ref="PMobileInput" :style="inputStyle" v-model="form.mobile" :placeholder="$t('inputPhoneNumber')" />
                                <div v-if="onlineOrderBaseSettingVO && onlineOrderBaseSettingVO.qrSmsVerEnable === 1" class="inputSuffix" @click="sendCode">{{ $t('verify') }}</div>
                            </div>
                        </VeeField>
                    </div>
                </VeeForm>
                <div v-else class="isVerifyItem">
                    <div class="name">{{ form.username }}</div>
                    <div class="mobile">+1 {{ phoneFormat(formatMobile) }}</div>
                </div>
            </div>
        </div>
        <CodeModal :values="formatMobile" ref="CodeModal" @confirm="confirms" />
    </div>
</template>

<script>
import { get_order_setting } from '@/api/modules/order.js';
import { useMainStore } from '@/store';
import { useGlobalStore } from '@/store/global';
import { useLanguageStore } from '@/store/language';
import Liner from '@/components/Liner/Liner.vue';
import CodeModal from './codeModal.vue';
import NewInput from '@/components/newInput/index.vue';
import { phoneFormat } from '@/utils/index.js';
import { yup, toTypedSchema, usernameField } from '@/utils/formValidation.js';
export default {
    components: {
        Liner,
        CodeModal,
        NewInput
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
        },
        onlineOrderBaseSettingVO: {
            type: Object,
            default: () => ({})
        }
    },
    data() {
        return {
            mode: 1,
            schema: toTypedSchema(
                yup.object({
                    username: usernameField(this.$t('enterName'), this.$t('invalidUsernameCharacters')),
                    mobile: yup.string().required(this.$t('enterPhoneNumber'))
                })
            ),
            form: {
                username: '',
                mobile: ''
            },
            touristOrderEnable: 0,
            isVerify: false,
            errorFields: [],
            labelStyle: {
                color: '#f55a56',
                padding: '0 10px',
                fontSize: '15.5px'
            },
            classStyle: {
                height: '56px',
                fontSize: '13px'
            },
            containerStyle: {
                borderRadius: '10px',
                height: '57px',
                padding: '0 20px ',
                border: '0.5px solid #dadbde'
            },
            warningStyle: {
                color: '#ff3a3a !important',
                fontSize: '15.5px !important'
            },
            inputStyle: {
                fontSize: '14px',
                color: '#333333'
            }
        };
    },
    computed: {
        isLogin() { return useMainStore().isLogin; },
        userInfo() { return useMainStore().userInfo; },
        merchantInfo() { return useMainStore().merchantInfo; },
        seatNum() { return useGlobalStore().seatNum; },
        num() { return useGlobalStore().num; },
        seatId() { return useGlobalStore().seatId; },
        languageDiningList() { return useLanguageStore().languageDiningList; },
        merchantDetail() { return useMainStore().merchantDetail; },
        orderMode() { return useMainStore().orderMode; },
        isAddres() {
            if (this.deliveryAddress.mapDetail) {
                return true;
            }
            return false;
        },
        dineInName() {
            let name = this.languageDiningList ? this.languageDiningList.filter((item) => item.id == 14) : [];
            return name.length > 0 ? name[0].name : null;
        },
        formatMobile() {
            return this.form.mobile.replace(/^\+1\s*/, '').replace(/\D/g, '');
        }
    },
    watch: {
        form: {
            handler(newVal, oldVal) {
                this.$emit('update:user', newVal);
            },
            deep: true,
            immediate: true
        },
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
        get_order_setting({ merchantId: this.merchantInfo.merchantId })
            .then(({ data }) => {
                this.touristOrderEnable = data.onlineOrderBaseSettingVO.touristOrderEnable;
            })
            .finally(() => {
                let loginInfo = JSON.parse(localStorage.getItem('loginInfo') || 'null');

                if (loginInfo && loginInfo.time && new Date().getTime() - loginInfo.time < 1000 * 60 * 60 * 3) {
                    if (this.onlineOrderBaseSettingVO?.qrSmsVerEnable === 1) {
                        this.isVerify = true;
                    }
                    this.form.username = loginInfo.name;
                    this.form.mobile = loginInfo.phone;
                    this.$emit('confirm', this.isVerify);
                } else {
                    this.isVerify = false;
                    localStorage.removeItem('loginInfo');
                }
            });
    },
    methods: {
        resetUser() { useMainStore().resetUser(); },
        async validate() {
            const { valid, errors } = await this.$refs.formRef.validate();
            if (!valid) {
                this.errorFields = Object.keys(errors);
                const el = document.getElementById('logins');
                if (el) {
                    el.scrollIntoView({ behavior: 'smooth' });
                }
                this.$toast(this.$t('confirmCustomerMsg'));
                throw Object.values(errors);
            }
            if (this.onlineOrderBaseSettingVO?.qrSmsVerEnable === 0) {
                this.setLoginInfo();
            }
            this.errorFields = [];
            return this.form;
        },
        back() {
            this.$router.push({
                path: '/dineIn/qrOrder/index',
                query: {
                    toScale: true,
                    tableId: btoa(this.seatId),
                    tableName: this.seatNum,
                    confirmToQr: true
                }
            });
        },
        async sendCode() {
            const data = await this.validate();
            this.$refs['CodeModal'].show = true;
        },
        confirms() {
            this.isVerify = true;
            this.setLoginInfo();
            this.$emit('confirm', this.isVerify);
        },
        setLoginInfo() {
            let data = {
                name: this.form.username,
                phone: this.formatMobile,
                time: new Date().getTime()
            };
            localStorage.setItem('loginInfo', JSON.stringify(data));
        },
        hasError(fieldName) {
            return this.errorFields.includes(fieldName);
        },
        phoneFormat,
        formatter(value) {
            if (value === '') {
                return '';
            }
            if (value === '.') {
                return '0.';
            }
            let interger = '';
            let decimal = '';
            if (value.includes('.')) {
                if (value.slice(-1) === '.') {
                    if (value.match(/\./g).length > 1) {
                        return value.slice(0, -1);
                    }
                    return value;
                }
                interger = value.split('.')[0];
                decimal = value.split('.')[1];
                interger = interger.replace(/[^0-9]/g, '');
                interger = parseFloat(interger).toLocaleString();
                return `${interger}.${decimal}`;
            } else {
                interger = value.replace(/[^0-9]/g, '');
                return parseFloat(interger).toLocaleString();
            }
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
    .dineIn {
        display: flex;
        justify-content: space-between;
        background-color: #ffffff;
        padding: 10px;
        border-radius: 15px;
        align-items: center;
        height: 77px;
        box-sizing: border-box;
        .msg {
            display: flex;
            align-items: center;
            .icon {
                height: 30px;
                width: 30px;
                margin-right: 15px;
            }
            .content {
                .name {
                    color: #000000;
                    font-size: 16px;
                    line-height: 22px;
                    font-weight: 500;
                }
                .mobile {
                    font-weight: 400;
                    font-size: 14px;
                    line-height: 19.5px;
                    margin-top: 5px;
                }
            }
        }
        .btn {
            border: 0.5px solid #cdcdcd;
            padding: 6.5px 15px;
            border-radius: 20px;
            display: flex;
            justify-content: center;
            align-items: center;
            height: 30px;
            box-sizing: border-box;
            font-size: 12px;
            line-height: 17px;
            color: #666666;
        }
    }
    .dineOrder {
        background-color: #ffffff;
        padding: 15px 10px;
        box-sizing: border-box;
        border-radius: 15px;
        color: #000000;
        font-size: 16px;
        line-height: 22px;
        margin-top: 10px;
        .type {
            display: flex;
            justify-content: space-between;
            cursor: pointer;
            .left {
                display: flex;
                align-items: center;
                .icon {
                    width: 30px;
                    height: 30px;
                    margin-right: 15px;
                }
            }
            .right {
                display: flex;
                align-items: center;
                .icon {
                    width: 15px;
                    height: 15px;
                    margin-left: 10px;
                }
            }
        }
        &--formWrp {
            width: 100%;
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
            height: 40px;
            width: 190px;
            .text {
                font-size: 16px;
                font-weight: 500;
                line-height: 22.4px;
                color: #ffffff;
            }
            .iconNext {
                width: 10px;
                height: 11.5px;
                margin-right: 5px;
            }
        }

        &-touristBtn {
            @include flex;
            font-size: 14px;
            font-weight: 400;
            color: #7469f4;
            border-bottom: 0.5px solid #7469f4;
            .text {
                font-size: 14px;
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
                    font-size: 11px;
                    font-weight: 400;
                    line-height: 17px;
                    margin-left: 4px;
                }
            }

            &-btn {
                max-width: fit-content;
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
            background-color: #fff;
            &-title {
                color: #333333;
                font-size: 12px;
                font-weight: 500;
                line-height: 17px;
                margin-bottom: 8px;
            }
            .isVerifyItem {
                .name {
                    font-size: 16px;
                    font-weight: 500;
                    color: #333;
                }
                .mobile {
                    font-size: 14px;
                    font-weight: 400;
                    color: #333;
                    margin-top: 10px;
                }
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
        margin: 16px 0;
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

.mt-32 {
    margin-top: 16px;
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

.inputPrefix {
    min-width: 46.5px;
    text-align: center;
    border-right: 1px solid rgba(220, 220, 223, 1);
    font-size: 16px;
    margin-right: 16px;
}

.inputSuffix {
    padding: 5px 15px;
    background-color: #f6f2ff;
    color: rgba(116, 105, 244, 1);
    text-align: center;
    border-radius: 8px;
    font-size: 14px;
    min-width: 40px;
    cursor: pointer;
}

:deep(.u-input) {
    height: 50px;
    border-radius: 10px;
    padding: 0 20px !important;
}

:deep(.uni-input-input) {
    font-size: 13px;
}

.pInputClass {
    border-radius: 11px !important;
}

.labelClass {
    padding: 0 10px;
    color: red;
}
</style>
