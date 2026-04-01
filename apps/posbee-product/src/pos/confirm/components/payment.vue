<template>
    <div class="payment">
        <div class="payment-title title">
            {{ $t('paymentMethod') }}
        </div>
        <div class="list">
            <div class="item" @click="clickItem(0)" v-if="paymentArray.includes(0) && paymentList.find((item) => item.type == 0).supportApplePay">
                <div class="content">
                    <img class="icon" src="@/assets/images/pay/apply.png" />
                    <div class="fontContent">
                        <div class="label">{{ $t('Apple Pay') }}</div>
                    </div>
                </div>
                <div class="checkWrp" :class="{ check: type == 0 }" role="button">
                    <img v-show="type == 0" class="image" src="@/assets/images/common/icon_check.svg" alt="check icon" />
                </div>
            </div>
            <div class="item" @click="clickItem(2)" v-if="paymentArray.includes(2)">
                <div class="content">
                    <img class="icon" src="@/assets/images/pay/icon_card3.png" />
                    <div class="fontContent">
                        <div class="label">{{ $t('creditCard') }}</div>
                    </div>
                </div>
                <div class="checkWrp" :class="{ check: type == 2 }" role="button">
                    <img v-show="type == 2" class="image" src="@/assets/images/common/icon_check.svg" alt="check icon" />
                </div>
            </div>
            <div class="infoWrp" v-show="type === 2">
                <VeeForm ref="infoFrom" as="div" :validation-schema="schema">
                    <VeeField name="nickName" v-model="form.nickName" v-slot="{}">
                        <PaymentInput class="mg-20" v-model="form.nickName" :placeholder="$t('cardholderName')"></PaymentInput>
                    </VeeField>
                    <VeeField name="cardNum" v-model="form.cardNum" v-slot="{}" class="mt-32">
                        <CardNumberInput class="mg-20" :showTitle="false" v-model="form.cardNum" :formError="formError"></CardNumberInput>
                    </VeeField>
                    <div class="dateWrp">
                        <VeeField name="date" v-model="form.date" v-slot="{}">
                            <PaymentInput class="date" v-model="form.date" type="number" maxlength="4" placeholder="MM/YY"></PaymentInput>
                        </VeeField>
                        <VeeField name="cvv" v-model="form.cvv" v-slot="{}">
                            <PaymentInput class="cvv" v-model="form.cvv" type="number" maxlength="4" placeholder="CVV"></PaymentInput>
                        </VeeField>
                    </div>
                </VeeForm>
            </div>
            <div class="item" @click="clickItem(1)" v-if="paymentArray.includes(1) && !hasBogo">
                <div class="content">
                    <img class="icon" src="@/assets/images/pay/icon_store4.png" />
                    <div class="fontContent">
                        <div class="label">{{ $t('inStorePayment') }}</div>
                        <div class="notes">{{ $t('selectInStorePayment') }}</div>
                    </div>
                </div>
                <div class="checkWrp" :class="{ check: type == 1 }" role="button">
                    <img v-show="type == 1" class="image" src="@/assets/images/common/icon_check.svg" alt="check icon" />
                </div>
            </div>
        </div>
        <ToolTipModal ref="payError">{{ $t(payErrorText) }}</ToolTipModal>
        <ToolTipModal ref="muanChange">
            <div class="pay--mealChange">
                {{ $t(payErrorText) }}
            </div>
        </ToolTipModal>
    </div>
</template>
<script>
import PaymentInput from '@/pos/payment/components/PaymentInput.vue';
import CardNumberInput from '@/pos/payment/components/CardNumberInput.vue';
import ToolTipModal from '@/components/ToolTipModal/ToolTipModal.vue';
import { yup, toTypedSchema, usernameField } from '@/utils/formValidation.js';
import { showLoadingToast, closeToast } from 'vant';
import { online_pay } from '@/api/modules/order.js';
import dayjs from 'dayjs';
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore';
dayjs.extend(isSameOrBefore);
import { useMainStore } from '@/store'
import { useMerchaStore } from '@/store/mercha'
import { useGlobalStore } from '@/store/global'
export default {
    name: 'payment',
    components: {
        PaymentInput,
        CardNumberInput,
        ToolTipModal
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
            type: 0,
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
            formError: [],
            payErrorText: 'paymentFailedRetry',
            info: {},
            count: 0
        };
    },
    watch: {
        paymentList: {
            handler(val, oldVal) {
                // 如果新旧值相同，则不执行后续逻辑
                if (JSON.stringify(val) === JSON.stringify(oldVal)) {
                    return;
                }
                if (val.length) {
                    this.type = this.paymentArray.includes(0) && this.paymentList.find((item) => item.type == 0).supportApplePay ? 0 : this.paymentArray.includes(2) ? 2 : 1;
                }
                this.count += 1;
                this.$emit('selected', val.length ? this.type : null, this.count);
            },
            deep: true,
            immediate: true
        }
    },
    created() {
        // const urlParams = new URLSearchParams(window.location.search);
        // //一级域名停留在confirm页面没有mid情况下取缓存并重新调用聚合接口
        // if (!urlParams.get('mid')) {
        //     useGlobalStore().getProductMsg(this.mId);
        // }
        useGlobalStore().getProductMsg(this.mId);
    },
    computed: {
        payOrderInfo() { return useMainStore().payOrderInfo },
        merchantInfo() { return useMainStore().merchantInfo },
        cart() { return useMainStore().cart },
        takeoutTime() { return useMerchaStore().takeoutTime },
        expectedPickupTime() { return useMerchaStore().expectedPickupTime },
        paymentSetting() { return useMerchaStore().paymentSetting },
        mId() { return useMerchaStore().mId },
        orderMode() { return useMainStore().orderMode },
        appointmentTime() { return useMainStore().appointmentTime },
        hasBogo() { return useMainStore().hasBogo },
        paymentList() {
            const paymentArr = [
                {
                    typeName: 'store',
                    label: 'inStorePayment',
                    notes: 'selectInStorePayment',
                    icon: '@/assets/images/pay/icon_store4.png',
                    type: 1
                },
                {
                    typeName: 'card',
                    label: 'creditCard',
                    icon: '@/assets/images/pay/icon_card3.png',
                    type: 2
                },

                {
                    typeName: 'applePay',
                    label: 'Apple Pay',
                    icon: '@/assets/images/pay/apply.png',
                    type: 0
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
        },
        paymentArray() {
            let array = [];
            this.paymentList.map((item) => {
                array.push(item.type);
            });
            return array;
        },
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
        }
    },
    methods: {
        setCartToStorage(...args) { return useMainStore().setCartToStorage(...args) },
        setPayOrderInfo(...args) { return useMainStore().setPayOrderInfo(...args) },
        setAppointmentTime(...args) { return useMerchaStore().setAppointmentTime(...args) },
        getPaymentSettingChannel(...args) { return useMerchaStore().getPaymentSettingChannel(...args) },

        clickItem(item) {
            if (item == this.type) {
                return;
            }
            this.type = item;
            this.form = {
                // 持卡人姓名
                nickName: '',
                // 信用卡号
                cardNum: '',
                // 有效期
                date: '',
                // 信用卡密码
                cvv: ''
            };
            this.$emit('selected', item);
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
            let date = dayjs(this.appointmentTime).subtract(minute, 'minute');
            // 判断营业时间是否存在 并且预约时间不能在当前时间之前
            if (this.appointmentTime && !dayjs().isSameOrBefore(date)) {
                this.$refs['CartModal'].visible = true;
                return true;
            }
            return false;
        },
        // 点击支付
        async payFun(info) {
            if (this.forbiddenPayBtn) {
                return;
            }
            this.info = info;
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
                if (this.type === 2) {
                    const { valid } = await this.$refs.infoFrom.validate();
                    if (!valid) {
                        this.forbiddenPayBtn = false;
                        closeToast();
                        return;
                    }
                    const data = {
                        orderInfo: this.payOrderInfo,
                        // 支付方式
                        payChannelType: this.type,
                        // 预约时间
                        // scheduledTime: 1,
                        userCardInfoDTO: {
                            // 银行卡号
                            account: this.form.cardNum,
                            // 过期时间
                            expiry: this.form.date,
                            // 持卡人姓名
                            name: this.form.nickName,
                            cvv: this.form.cvv
                        }
                    };
                    this.goPaly(data);
                } else if (this.type == 1) {
                    const data = {
                        orderInfo: this.payOrderInfo,
                        // 支付方式
                        payChannelType: this.type
                        // 预约时间
                        // scheduledTime: 1,
                    };
                    this.goPaly(data);
                }
            } catch (error) {
                this.formError = error;
            }
        },
        // 前往支付
        goPaly(data) {
            online_pay(data)
                .then((res) => {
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
                            path: '/pos/orderDetail/index',
                            query: {
                                orderId: res.data.orderId,
                                pay: true
                            }
                        });
                    } else {
                        this.$gtagFun('type_PaymentSubmitFaild');
                        this.$refs['payError'].visible = true;
                    }
                })
                .catch(() => {
                    this.$gtagFun('type_PaymentSubmitFaild');
                })
                .finally(() => {
                    closeToast();
                    this.forbiddenPayBtn = false;
                });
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
        }
    }
};
</script>
<style lang="scss" scoped>
.payment {
    &-title {
        width: inherit;
        font-size: 18px;
        font-weight: 500;
        line-height: 22.4px;
    }
}

.list {
    .item {
        display: flex;
        padding: 13px 15px;
        box-sizing: border-box;
        background-color: #f5f5f8;
        border-radius: 10px;
        margin-top: 12px;
        display: flex;
        justify-content: space-between;
        .content {
            display: flex;
            align-items: center;
            .fontContent {
                .label {
                    font-size: 16px;
                    font-weight: 400;
                    margin-left: 10px;
                    color: #000000;
                }
                .notes {
                    font-size: 11px;
                    font-weight: 400;
                    color: #666666;
                    margin-left: 10px;
                }
            }

            .icon {
                width: 18.5px;
                height: 18.5px;
            }
        }
        .checkWrp {
            width: 18px;
            height: 18px;
            border: 1.5px solid #cdcdcd;
            border-radius: 25px;
            display: flex;
            justify-content: center;
            align-items: center;
            .image {
                width: 12px;
                height: 12px;
            }
        }
    }
}
.check {
    background-color: #7469f4;
    width: 18px;
    height: 18px;
    border: 1.5px solid transparent !important;
}
.mg-20 {
    margin-top: 10px;
}
.dateWrp {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 5px;
    > * {
        flex: 1;
        min-width: 0;
        margin-right: 16px;

        &:last-child {
            margin-right: 0;
        }
    }
    :deep(.container) {
        width: 100%;
    }
    :deep(.payinput) {
        width: 100%;
        box-sizing: border-box;
    }
}
</style>
