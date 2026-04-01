<template>
    <div class="pay">
        <NavBar :title="$t('paymentPage')" :isGoBack="false" @goBack="back"></NavBar>
        <div class="pay--priceWrp">
            <div class="pay--priceWrp-title">{{ numberFilter($t('amountPayable')) }}</div>
            <div class="pay--priceWrp-amount">${{ numberFilter(subTotal, "00") }}</div>
        </div>
        <div class="pay--paymentWrp">
            <apple-pay-button buttonstyle="white" type="plain" locale="en-US" @click="onApplePayButtonClickedPayJs"></apple-pay-button>
        </div>
        <!-- <div class="pay--footer" v-show="[1, 2].includes(payChannelType)">
            <u-button class="pay--footer-submit" :disabled="forbiddenPayBtn" @click="payFun">{{ $t('submit') }}</u-button>
        </div> -->
        <ToolTipModal ref="payError">{{ $t(payErrorText) }}</ToolTipModal>
        <!-- 预约时间弹框 -->
        <CartModal ref="CartModal" isPayPage :payOrderMode="this.options.orderMode" @confirm="toSetTime" @cancel="toCart"></CartModal>
        <!-- 登录信息超时弹窗 -->
        <LoginTimeoutModal />
        <!--  餐品不在可售时间弹框  -->
        <NonSaleTimeModal ref="NonSaleTimeModal" :list="nonSaleTimeMenuList" @confirm="toCart"></NonSaleTimeModal>
    </div>
</template>

<script>
import { online_pay } from '@/api/modules/order.js';
import { showLoadingToast, closeToast } from 'vant';
import NonSaleTimeModal from '@/pos/cart/components/NonSaleTimeModal.vue';
import { check_apple_pay_merchant } from '@/api/modules/pay.js';
import CryptoJS from 'crypto-js';
import { useMainStore } from '@/store'
import { useMerchaStore } from '@/store/mercha'
import { useLanguageStore } from '@/store/language'

export default {
    components: {
        NonSaleTimeModal
    },
    data() {
        return {
            // 应付金额
            subTotal: '',
            // 支付方式 1为店内支付 2为信用卡支付
            payChannelType: 0,
            // 对话框
            show: false,
            payErrorText: 'paymentFailedRetry',
            // 不在可售时间的餐品
            nonSaleTimeMenuList: [],
            // 禁用支付按钮
            forbiddenPayBtn: false,
            options: {}
        };
    },
    mounted() {
        const param = this.$route.query;
        const option = param.query;
        // let val = decodeURIComponent(atob(option.info).replace(/%25/g, '%'));
        const keyHex = CryptoJS.enc.Utf8.parse('nvmcol'.padEnd(16, '0'));
        const decryptedCiphertext = CryptoJS.enc.Hex.parse(option.info);
        const decrypted = CryptoJS.AES.decrypt({ ciphertext: decryptedCiphertext }, keyHex, {
            mode: CryptoJS.mode.ECB,
            padding: CryptoJS.pad.Pkcs7
        });
        let plaintext = decrypted.toString(CryptoJS.enc.Utf8);

        this.options = JSON.parse(plaintext);
        this.subTotal = this.options.subTotal;
        localStorage.setItem('languageId', JSON.stringify(this.options.languageId));

        useMainStore().setMerchantInfo(this.options.merchantInfo);
        useLanguageStore().setActiveLang(this.options.activeLang);
        useLanguageStore().setdingLanguage(this.options.dingLanguage);
        useLanguageStore().setLang(this.options.lang);
        useLanguageStore().setLuanguage({
            code: this.options.lang,
            id: this.options.languageId,
            isFirst: false,
            name: this.options.activeLang
        });
    },
    beforeUnmount() {
        this.setPayOrderInfo({});
    },
    mounted() {
        //给页面的title赋值
        let merchantName = this.merchantInfo?.merchantDetail?.merchantName || '';
        if (merchantName) {
            document.title = merchantName;
        }
    },
    computed: {
        mId() { return useMerchaStore().mId },
        merchantInfo() { return useMainStore().merchantInfo },
        payOrderInfo() {
            return this.options.payOrderInfo || {};
        },
        cart() {
            return this.options.cart || {};
        },
        takeoutTime() {
            return this.options.takeoutTime;
        },
        expectedPickupTime() {
            return this.options.expectedPickupTime;
        },
        paymentSetting() {
            return this.options.paymentSetting;
        },
        orderMode() {
            return this.options.orderMode;
        },
        appointmentTime() {
            return this.options.appointmentTime;
        },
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
        merchantInfo() {
            return this.options?.merchantInfo;
        },
        merchantName() {
            return this.options.merchantInfo?.merchantDetail?.merchantName || '';
        }
    },
    methods: {
        setCartToStorage(...args) { return useMainStore().setCartToStorage(...args) },
        setPayOrderInfo(...args) { return useMainStore().setPayOrderInfo(...args) },
        setAppointmentTime(...args) { return useMerchaStore().setAppointmentTime(...args) },
        // 获取支付方式
        changePay(payChannelType) {
            this.payChannelType = payChannelType;
        },

        // 前往支付
        async goPaly(data) {
            showLoadingToast({ message: this.$t('loading'), forbidClick: true, duration: 0 });
            try {
                const res = await online_pay(data);

                if (res.code == '10005') {
                    window.location.href = `${this.options.domain}#/pos/accountCancel/accountCancel`;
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
                    let cannotMealList = btoa(encodeURIComponent(JSON.stringify(this.cannotMealList).replace(/%/g, '%25')));
                    window.location.href = `${this.options.domain}#/pos/orderDetail/index?orderId=${res.data.orderId}&pay=true&cannotMealList=${cannotMealList}&jump=true`;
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
        // 跳转到修改时间页面
        toSetTime() {
            window.location.replace(`${this.options.domain}#/pos/repast/repast?pay=1`);
        },
        toCart() {
            window.location.href = `${this.options.domain}#/pos/cart/cart`;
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
                })
                    .then(({ data }) => {
                        let merchantSession = JSON.parse(data);
                        session.completeMerchantValidation(merchantSession).catch((err) => {});
                    })
                    .catch((err) => {});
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
        },
        back() {
            this.$router.push({
                path: '/pos/order/index',
                query: {
                    channelOrderingId: this.options.orderMode
                }
            });
        }
    }
};
</script>

<style lang="scss" scoped>
page {
    background-color: #f5f5f8;
}
.pay {
    width: 100%;
    padding-bottom: 110px;
    position: relative;

    &--priceWrp {
        width: 100%;

        padding: 45px 25px 35px 25px;
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        &-title {
            color: #666666;
            font-size: 14px;
            line-height: 19.5px;
            font-weight: 400;
        }

        &-amount {
            color: #000000;
            font-size: 30px;
            font-weight: 500;
            line-height: 42px;
            margin-top: 15px;
            // @include inter;
        }
    }

    &--paymentWrp {
        width: 100%;
        padding: 0 16px;
        box-sizing: border-box;
        margin-top: 20px;

        &--item {
            width: inherit;
            height: 52.5px;

            background-color: #ffffff;
            border-radius: 15px;
            display: flex;
            align-items: center;
            padding: 20px 15px;
            box-sizing: border-box;
            margin-top: 20px;
            justify-content: center;
            .icon {
                width: 24px;
                height: 24px;
                margin: 0;
            }

            .text {
                margin-left: 5px;
                color: #333333;
                font-size: 16px;
                font-weight: bold;
                line-height: 20px;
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
        padding: 16px 16px 30px 16px;
        box-sizing: border-box;
        border-radius: 8px;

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
    margin-top: 15px;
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
