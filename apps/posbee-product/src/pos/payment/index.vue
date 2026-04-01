<template>
    <div class="pay">
        <NavBar :title="$t('paymentPage')"></NavBar>
        <div class="pay--priceWrp">
            <div class="pay--priceWrp-title">{{ numberFilter($t('amountPayable')) }}</div>
            <div class="pay--priceWrp-amount">${{ numberFilter(subTotal, "00") }}</div>
        </div>
        <div class="pay--paymentWrp">
            <div v-for="(item, index) in paymentList" :key="index">
                <a
                    href="javascript:void(0);"
                    role="button"
                    v-if="item.paymentChannelId !== 6"
                    class="pay--paymentWrp--item"
                    :class="item.payChannelType === payChannelType ? 'item-active' : ''"
                    @click="changePay(item.payChannelType)"
                >
                    <img class="icon" :src="item.payChannelType === payChannelType ? item.activeIcon : item.icon" />
                    <span class="text">{{ $t(item.label) }}</span>
                </a>
                <apple-pay-button v-if="item.paymentChannelId === 6 && item.supportApplePay" buttonstyle="black" type="plain" locale="en-US" @click="onApplePayButtonClickedPayJs"></apple-pay-button>
            </div>
        </div>
        <div class="pay--infoWrp" v-show="payChannelType === 2">
            <VeeForm ref="infoFrom" as="div" :validation-schema="schema">
                <VeeField name="nickName" v-model="form.nickName" v-slot="{}">
                    <PaymentInput v-model="form.nickName" :placeholder="$t('cardholderName')">
                        {{ $t('cardholderName') }}
                    </PaymentInput>
                    <!-- <MyInput :label="$t('cardholderName')" v-model="form.nickName" placeholder="持卡人姓名"></MyInput> -->
                </VeeField>
                <VeeField name="cardNum" v-model="form.cardNum" v-slot="{}" class="mt-32">
                    <!--					<PaymentInput v-model="form.cardNum" type="number" maxlength="19"-->
                    <!--						:placeholder="$t('creditCardPayment')">{{$t('cardNumber')}}-->
                    <!--					</PaymentInput>-->
                    <CardNumberInput v-model="form.cardNum" :formError="formError"></CardNumberInput>
                    <!-- <MyInput :label="$t('cardNumber')" mode="number" :maxlength="19" v-model="form.cardNum"
					                      :placeholder="$t('creditCardPayment')">
					                  </MyInput> -->
                </VeeField>
                <div class="pay--infoWrp--dateWrp mt-32">
                    <VeeField name="date" v-model="form.date" v-slot="{}">
                        <PaymentInput class="date" v-model="form.date" type="number" maxlength="4" placeholder="MM/YY">
                            {{ $t('expirationDate') }}
                        </PaymentInput>
                        <!-- <MyInput class="date" mode="number" :label="$t('expirationDate')" :maxlength="4"
					                          v-model="form.date" placeholder="MM/YY"></MyInput> -->
                    </VeeField>
                    <VeeField name="cvv" v-model="form.cvv" v-slot="{}">
                        <PaymentInput class="cvv" v-model="form.cvv" type="number" maxlength="4" placeholder="CVV">CVV</PaymentInput>
                        <!-- <MyInput class="cvv" mode="number" :maxlength="4" label="CVV" v-model="form.cvv"
					                          placeholder="CVV"></MyInput> -->
                    </VeeField>
                </div>
            </VeeForm>
        </div>
        <div class="pay--footer" v-show="[1, 2].includes(payChannelType)">
            <button type="button" class="pay--footer-submit" :disabled="forbiddenPayBtn" @click="payFun">{{ $t('submit') }}</button>
        </div>
        <DialogDodal ref="DialogDodal" @confirm="confirm">{{ $t('selectInStorePayment') }}</DialogDodal>
        <ToolTipModal ref="payError">{{ $t(payErrorText) }}</ToolTipModal>
        <ToolTipModal ref="muanChange">
            <div class="pay--mealChange">
                {{ $t(payErrorText) }}
            </div>
        </ToolTipModal>
        <!-- 预约时间弹框 -->
        <CartModal ref="CartModal" @confirm="toSetTime"></CartModal>
        <!-- 登录信息超时弹窗 -->
        <LoginTimeoutModal />
        <!--  餐品不在可售时间弹框  -->
        <NonSaleTimeModal ref="NonSaleTimeModal" :list="nonSaleTimeMenuList"></NonSaleTimeModal>
    </div>
</template>

<script>
import PaymentInput from './components/PaymentInput.vue';
import { yup, toTypedSchema, usernameField } from '@/utils/formValidation.js';
import { online_pay, paymentSettingChannel } from '@/api/modules/order.js';
import { showLoadingToast, closeToast } from 'vant';
import CardNumberInput from '@/pos/payment/components/CardNumberInput.vue';
import NonSaleTimeModal from '@/pos/cart/components/NonSaleTimeModal.vue';
import { check_apple_pay_merchant, apple_auth } from '@/api/modules/pay.js';
import { useMainStore } from '@/store'
import { useMerchaStore } from '@/store/mercha'

export default {
    components: {
        NonSaleTimeModal,
        CardNumberInput,
        PaymentInput
    },
    data() {
        return {
            schema: toTypedSchema(
                yup.object({
                    nickName: usernameField(this.$t('enterCardholderName'), this.$t('invalidUsernameCharacters')),
                    cardNum: yup.string().required(this.$t('enterCreditCardNumber')),
                    date: yup.string().required(this.$t('incompleteExpirationDate')).length(4),
                    cvv: yup.string().required(this.$t('incompleteCVV')).min(3).max(4)
                })
            ),
            form: {
                // 持卡人姓名
                nickName: '',
                // 信用卡号
                cardNum: '',
                // 有效期
                date: '',
                // 信用卡密码
                cvv: ''
            },
            // 应付金额
            subTotal: '',
            // 支付方式 1为店内支付 2为信用卡支付
            payChannelType: 0,
            // 对话框
            show: false,
            payErrorText: 'paymentFailedRetry',
            // 表单验证不通过列表
            formError: [],
            // 不在可售时间的餐品
            nonSaleTimeMenuList: [],
            // 禁用支付按钮
            forbiddenPayBtn: false
        };
    },
    mounted() {
        const option = this.$route.query;
        this.initPaymentMethod();
        this.subTotal = option.subTotal;
    },
    beforeUnmount() {
        this.setPayOrderInfo({});
    },
    computed: {
        payOrderInfo() { return useMainStore().payOrderInfo },
        merchantInfo() { return useMainStore().merchantInfo },
        cart() { return useMainStore().cart },
        takeoutTime() { return useMerchaStore().takeoutTime },
        expectedPickupTime() { return useMerchaStore().expectedPickupTime },
        paymentSetting() { return useMerchaStore().paymentSetting },
        orderMode() { return useMainStore().orderMode },
        appointmentTime() { return useMainStore().appointmentTime },
        // 当前非当前就餐方式的餐品
        cannotMealList() {
            let newcart = [];
            if (this.cart.length) {
                newcart = this.cart.filter((v) => {
                    if (!v.channelIds.includes(this.orderMode) || v.mealStatus == 3) {
                        return v;
                    }
                });
            }
            return newcart;
        },
        merchantName() {
            return this.merchantInfo?.merchantDetail?.merchantName || '';
        },
        paymentList() {
            const paymentArr = [
                {
                    type: 'store',
                    label: 'inStorePayment',
                    icon: '@/assets/images/pay/icon_store.png',
                    activeIcon: '@/assets/images/pay/icon_store_active.png',
                    payChannelType: 1
                },
                {
                    type: 'card',
                    label: 'creditCardPayment',
                    icon: '@/assets/images/pay/icon_card.png',
                    activeIcon: '@/assets/images/pay/icon_card_active.png',
                    payChannelType: 2
                }
            ];
            const channel = {
                // 自营外卖
                2: 'deliveryEnable',
                // 门店自提
                3: 'pickupEnable',
                // 车道自提
                4: 'driveThruEnable'
            };
            let list = this.paymentSetting
                .map((item, index) => {
                    const newItem = {
                        ...item,
                        ...paymentArr[index]
                    };
                    // 检查支付方式是否启用
                    const isPaymentEnabled = newItem.enable !== 0;
                    // 检查对应渠道是否开启该支付方式
                    const isChannelEnabled = newItem[channel[this.orderMode]];
                    if (navigator.platform === 'ios' && item.paymentChannelId === 6) {
                        newItem.supportApplePay = window.ApplePaySession !== null;
                    }

                    // 支付方式启用且对应渠道开启该支付方式，则返回该支付方式
                    if (isPaymentEnabled && isChannelEnabled) {
                        return newItem;
                    }
                    return null;
                })
                .filter((item) => item !== null);

            let payList = list.filter((item) => item.paymentChannelId === 6);
            let otherList = list.filter((item) => item.paymentChannelId !== 6);
            return [...payList, ...otherList];
        }
    },
    watch: {
        form: {
            handler(newVale, oldValue) {
                const { nickName, cardNum, date } = newVale;
                if (nickName != '' && cardNum != '' && date != '') {
                    /* TODO: use lodash debounce */ uni.$u.debounce(() => {
                        this.$refs['infoFrom'].validateField('cardNum');
                    }, 500);
                }
            },
            deep: true
        }
    },
    methods: {
        setCartToStorage(...args) { return useMainStore().setCartToStorage(...args) },
        setPayOrderInfo(...args) { return useMainStore().setPayOrderInfo(...args) },
        setAppointmentTime(...args) { return useMerchaStore().setAppointmentTime(...args) },
        getPaymentSettingChannel(...args) { return useMerchaStore().getPaymentSettingChannel(...args) },
        // 获取支付方式
        changePay(payChannelType) {
            this.payChannelType = payChannelType;
        },
        // 点击支付
        async payFun() {
            this.forbiddenPayBtn = true;
            showLoadingToast({ message: this.$t('loading'), forbidClick: true, duration: 0 });
            try {
                this.$gtagFun('type_PaymentSubmit');
                // this.$refs['infoFrom'].validateField('cardNum')
                if (this.isTimeValid()) {
                    return;
                }
                if (!this.paymentList.length) {
                    return;
                }
                // 支付方式为信用卡支付
                if (this.payChannelType === 2) {
                    const { valid } = await this.$refs.infoFrom.validate();
                    if (!valid) {
                        return;
                    }
                    const data = {
                        orderInfo: this.payOrderInfo,
                        // 支付方式
                        payChannelType: this.payChannelType,
                        // 预约时间
                        // scheduledTime: 1,
                        userCardInfoDTO: {
                            // 银行卡号
                            account: this.form.cardNum,
                            // 过期时间
                            expiry: this.form.date,
                            // 持卡人姓名
                            name: this.form.nickName
                        }
                    };
                    await this.goPaly(data);
                }
                if (this.payChannelType === 1) {
                    this.$refs['DialogDodal'].visible = true;
                }
            } catch (error) {
                this.formError = error;
            } finally {
                closeToast();
                this.forbiddenPayBtn = false;
            }
        },
        // 前往支付
        async goPaly(data) {
            showLoadingToast({ message: this.$t('loading'), forbidClick: true, duration: 0 });
            try {
                const res = await online_pay(data);

                if (res.code == '10005') {
                    this.$router.replace('/pos/accountCancel/accountCancel');
                }
                if (res.code === '10001') {
                    this.notifyUserOfMenuItemUpdate(res);
                    return;
                }
                // 500异常代表卡号或其他问题，提示语由服务端提供
                if (res.code == 500) {
                    this.$gtagFun('type_PaymentSubmitFaild');
                    this.payErrorText = res.msg;
                    this.$refs['payError'].visible = true;
                    return;
                }
                // 没有订单号代表支付失败
                if (res.data.orderId) {
                    this.$gtagFun('type_PaymentSubmitSuccess');
                    // 调用vuex中的方法将这次购买的餐品清除
                    this.setCartToStorage(this.cannotMealList);
                    // 清除预约时间
                    this.setAppointmentTime('');
                    this.$router.replace({
                        path: '/pos/orderDetail/result',
                        query: {
                            orderId: res.data.orderId,
                            pay: true
                        }
                    });
                } else {
                    this.$gtagFun('type_PaymentSubmitFaild');
                    this.$refs['payError'].visible = true;
                }
            } catch (e) {
                this.$gtagFun('type_PaymentSubmitFaild');
                //TODO handle the exception
            } finally {
                closeToast();
            }
        },
        // 对话框确认触发
        confirm() {
            this.show = false;
            const data = {
                orderInfo: this.payOrderInfo,
                // 支付方式
                payChannelType: this.payChannelType
                // 预约时间
                // scheduledTime: 1,
            };
            this.goPaly(data);
        },
        // 是否符合时间条件
        isTimeValid() {
            // 需要减去的分钟
            let minute;
            // 外卖需要减去地址的配送时间
            if (this.orderMode === 2) {
                minute = this.takeoutTime;
            } else {
                // 不是外卖只减去订单配送时间
                minute = this.expectedPickupTime;
            }
            let date = this.$dayjs(this.appointmentTime).subtract(minute, 'minute');
            // 判断营业时间是否存在 并且预约时间不能在当前时间之前
            if (this.appointmentTime && !this.$dayjs().isSameOrBefore(date)) {
                this.$refs['CartModal'].visible = true;
                return true;
            }
            return false;
        },
        // 跳转到更换点餐页
        toRepast() {
            this.$router.push('/pos/repast/repast');
        },
        // 跳转到修改时间页面
        toSetTime() {
            this.$router.replace('/pos/repast/repast');
        },

        /** 初始化支付方式 */
        async initPaymentMethod() {
            await this.getPaymentSettingChannel(this.merchantInfo.merchantId);
            if (this.paymentSetting?.some((item) => item.paymentChannelId === 6)) {
                this.payChannelType = 0;
            } else {
                this.payChannelType = this.paymentList[0]?.payChannelType;
            }
        },
        /** 处理餐品发生变动 */
        notifyUserOfMenuItemUpdate(result) {
            this.$gtagFun('type_PaymentSubmitFaild');
            this.payErrorText = result.msg;
            const changeArr = JSON.parse(result.data);
            this.nonSaleTimeMenuList = changeArr.filter((item) => item.mealStatus === 7);

            if (this.nonSaleTimeMenuList.length > 0) {
                this.$refs.NonSaleTimeModal.open();
            } else {
                this.$refs['payError'].visible = true;
            }
        },
        onApplePayButtonClickedPayJs() {
            if (!ApplePaySession) {
                return;
            }

            this.payChannelType = 6;
            const ckeckoutUpdate = {
                newTotal: {
                    label: this.merchantName,
                    amount: this.subTotal / 100
                }
            };
            // Define ApplePayPaymentRequest
            const request = {
                countryCode: 'US',
                currencyCode: 'USD',
                merchantCapabilities: ['supports3DS'],
                supportedNetworks: ['visa', 'masterCard', 'amex', 'discover'],
                total: {
                    label: this.merchantName,
                    type: 'final',
                    amount: this.subTotal / 100
                }
            };

            // Create ApplePaySession
            const session = new ApplePaySession(3, request);

            session.onvalidatemerchant = (event) => {
                // 调用您自己的服务器请求一个新的商业会话。
                check_apple_pay_merchant({
                    url: event.validationURL
                }).then(({ data }) => {
                    let merchantSession = JSON.parse(data);
                    session.completeMerchantValidation(merchantSession).catch((err) => {});
                });
            };

            session.onpaymentmethodselected = (event) => {
                // 根据选择的支付方式定义applepaypaymentmethoduupdate。
                // 不需要更新或错误，传递一个空对象。
                session.completePaymentMethodSelection(ckeckoutUpdate);
            };

            session.onshippingmethodselected = (event) => {
                const update = {
                    newTotal: this.subTotal / 100
                };
                session.completeShippingMethodSelection(ckeckoutUpdate);
            };

            session.onshippingcontactselected = (event) => {
                // 根据选择的发货联系人定义ApplePayShippingContactUpdate。
                const update = {
                    newTotal: this.subTotal / 100
                };
                session.completeShippingContactSelection(ckeckoutUpdate);
            };

            session.onpaymentauthorized = async (event) => {
                const data = {
                    orderInfo: this.payOrderInfo,
                    payChannelType: 6,
                    userCardInfoDTO: {
                        paymentData: event.payment.token
                    }
                };
                await this.goPaly(data);
                const result = {
                    status: ApplePaySession.STATUS_SUCCESS
                };
                session.completePayment(result);
            };

            session.oncouponcodechanged = (event) => {
                // Define ApplePayCouponCodeUpdate
                const newTotal = calculateNewTotal(event.couponCode);
                const newLineItems = calculateNewLineItems(event.couponCode);
                const newShippingMethods = calculateNewShippingMethods(event.couponCode);
                const errors = calculateErrors(event.couponCode);

                session.completeCouponCodeChange({
                    newTotal: newTotal,
                    newLineItems: newLineItems,
                    newShippingMethods: newShippingMethods,
                    errors: errors
                });
            };

            session.oncancel = (event) => {
                // Payment canceled by WebKit
            };

            session.begin();
        }
    }
};
</script>

<style lang="scss" scoped>
.pay {
    width: 100%;
    padding-bottom: 110px;
    position: relative;

    &--priceWrp {
        width: inherit;
        margin-top: 16px;
        padding-left: 28px;
        box-sizing: border-box;

        &-title {
            color: #333333;
            font-size: 14px;
            line-height: 17px;
            font-weight: bold;
        }

        &-amount {
            color: #ff3a3a;
            font-size: 24px;
            font-weight: bold;
            line-height: 29px;
            margin-top: 7px;
            @include inter;
        }
    }

    &--paymentWrp {
        width: 100%;
        padding: 0 16px;
        box-sizing: border-box;
        margin-top: 20px;

        &--item {
            width: inherit;
            height: 52px;
            border: 0.5px solid #cccccc;
            border-radius: 8px;
            display: flex;
            align-items: center;
            padding: 0 14px;
            box-sizing: border-box;
            margin-bottom: 20px;

            .icon {
                width: 24px;
                height: 24px;
                margin: 0;
            }

            .text {
                color: #333333;
                font-size: 14px;
                font-weight: bold;
                line-height: 20px;
                margin-left: 12px;
            }
        }

        .item-active {
            border: 2px solid #ff3a3a;

            .text {
                color: #ff3a3a;
            }
        }
    }

    &--infoWrp {
        margin: 22px 16px;
        padding: 16px 14px;
        box-sizing: border-box;
        border-radius: 8px;
        border: 0.5px solid #e6e6e6;
        background: #fafafa;

        &--dateWrp {
            display: flex;
            justify-content: space-between;
            align-items: center;

            > * {
                flex: 1;
                margin-right: 16px;

                &:last-child {
                    margin-right: 0;
                }
            }
        }
    }

    &--mealChange {
        display: flex;
        align-items: center;
        justify-content: center;
        text-align: center;
        height: 124.5px;
    }

    &--footer {
        width: 100%;
        position: fixed;
        bottom: 38px;
        left: 0;
        padding: 0 16px;
        box-sizing: border-box;

        &-submit {
            color: #ffffff;
            width: 100%;
            height: 56px;
            border-radius: 28px;
            background-color: #ff3a3a;
            font-size: 18px;
            font-weight: bold;
            box-shadow: 0px 2.5px 10px 0px rgba(177, 33, 33, 0.3);
        }
    }
}

.mt-32 {
    margin-top: 16px;
}
</style>
<style>
apple-pay-button {
    --apple-pay-button-width: 100%;
    --apple-pay-button-height: 50px;
    --apple-pay-button-border-radius: 10px;
    --apple-pay-button-padding: 0px 0px;
    --apple-pay-button-box-sizing: border-box;
}
</style>
