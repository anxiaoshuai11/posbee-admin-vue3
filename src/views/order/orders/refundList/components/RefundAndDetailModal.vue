<template>
    <Modal v-model="visible" size="lg" :title="$t('refunded')" modal-class="refund-modal">
        <div class="container">
            <!-- 退款框 start-->
            <b-col cols="12" lg="5" md="6" sm="12">
                <div class="left">
                    <validation-observer ref="refundForm" #default="{ invalid }">
                        <b-form>
                            <!-- 退款金额 S--- -->
                            <validation-provider #default="{ errors }" :name="$t('refundPrice')" vid="refundPrice" rules="required|pricelimit">
                                <b-form-group :label="$t('refundPrice')">
                                    <b-input-group>
                                        <b-form-input id="refundPrice" type="text" v-model="refundAmount" @keydown="(e) => priceKeydpwn(e)" @blur="priceBlur" @focus="priceFocus" />
                                        <b-input-group-append>
                                            <b-button variant="outline-primary" @click="handleMaxReturn">
                                                {{ $t('upToReturn') }}
                                            </b-button>
                                        </b-input-group-append>
                                    </b-input-group>
                                    <small class="text-danger">{{ errors[0] }}</small>
                                </b-form-group>
                            </validation-provider>
                            <div>
                                <small v-if="formData && formData.subTotal" class="color999">
                                    {{ $t('actuallyPaid') }}: ${{ except100(formData.subTotal) }}，{{ $t('upToReturn') }}
                                    <span v-if="refunInfo.balanceAmount != null" class="colorFF3A3A">${{ except100(refunInfo.balanceAmount) }}</span>
                                    <span v-else class="colorFF3A3A">$ {{ except100(formData.subTotal) }}</span>
                                </small>
                            </div>
                            <!-- 退款金额 End--- -->
                            <b-form-group :label="$t('refundReason')" class="mt-2">
                                <v-select v-model="refundReason" label="name" :options="refundWayOptions" :clearable="false" @input="refundOptionChange" />
                            </b-form-group>
                            <validation-provider #default="{ errors }" :name="$t('otherReason')" vid="otherReason" :rules="`${refundOtherReason ? 'required|max:500' : ''}`">
                                <b-form-group :label="$t('otherReason')" class="mt-2" v-show="refundOtherReason">
                                    <b-form-input id="otherReason" :placeholder="$t('placeholder.enterContent')" v-model="otherRefundReason" />
                                    <small class="text-danger">{{ errors[0] }}</small>
                                </b-form-group>
                            </validation-provider>
                            <b-form-group :label="$t('refundWay')" class="mt-2">
                                <v-select v-model="refundChannel" label="label" :options="modeOption" :clearable="false" />
                            </b-form-group>
                        </b-form>
                    </validation-observer>
                </div>
            </b-col>
            <!-- 退款框 end -->
            <!-- 订单信息 start -->
            <b-col cols="12" md="6" sm="12">
                <div class="right">
                    <Details v-if="formData" :isDetailModal="false" :formData.sync="formData" :colsMd="3"></Details>
                </div>
            </b-col>
            <!-- 订单信息 end -->
        </div>

        <div slot="footer">
            <b-button variant="outline-primary" @click="onClose">{{ $t('closeBtn') }}</b-button>
            <b-button variant="primary" class="ml-1" @click="onSubmit">
                {{ $t('refundPrice') }}
                <span v-if="refundAmount != null">${{ refundAmount }}</span>
            </b-button>
        </div>

        <!-- 提示语 -->
        <showTipCallBack></showTipCallBack>
    </Modal>
</template>
<script>
import { order_list_detail, order_refund_post, order_refund_info, order_online_order_pos_refund } from '@/api/modules/order';
import { mapState } from 'vuex';
import vSelect from 'vue-select';
import showTipCallBack from './RefundToolTip.vue';
import { quick_online_post } from '@/api/modules/pay';
import { orderAllStatus } from '@/mixins/orderStatus';
import { formatAMPM } from '@/utils/time';
import { positiveIntegerFractionalPart } from '@/utils/validators';

import Details from '../../components/Details';

export default {
    components: {
        vSelect,
        showTipCallBack,
        Details
    },
    mixins: [orderAllStatus],
    filters: {
        formatAMPM
    },
    data() {
        return {
            visible: false,
            showtip: false,
            modeOption: [
                { label: this.$t('money'), value: 1 },
                { label: this.$t('CardPoint'), value: 2 },
                { label: 'Apple Pay', value: 6 }
            ],
            formData: {},
            refundAmount: '',
            refundChannel: '',
            refundReason: '',

            //退款原因option
            refundWayOptions: [],
            // 是否显示其他退款原因输入框
            refundOtherReason: false,
            //其他退款原因
            otherRefundReason: '',
            list: {},
            refunInfo: {}
        };
    },
    computed: {
        ...mapState('user', ['userInfo']),
        channel() {
            let obj = this.modeOption.find((item) => item.label === this.refundChannel.label);
            return obj?.value || '';
        }
    },
    watch: {
        visible(newVal) {
            if (newVal && this.formData?.payType >= 11 && this.formData?.payType !== 12) {
                this.modeOption = this.modeOption.filter((item) => item.value === 1);
            }
        }
    },
    mounted() {
        this.getReason();
        this.$extend('pricelimit', {
            validate: (val) => {
                if (this.refunInfo.balanceAmount) {
                    return val <= this.except100(this.refunInfo.balanceAmount) && val > 0 ? true : false;
                } else if (this.formData.subTotal) {
                    return val <= this.except100(this.formData.subTotal) && val > 0 ? true : false;
                }
            },
            // 不能超过最多可退金额
            message: this.$t('refundErrorText')
        });
    },
    methods: {
        //获取订单详情
        getForm(val) {
            let data = {
                merchantId: this.userInfo.merchantId,
                orderId: val.orderId
            };
            order_list_detail(data)
                .then((res) => {
                    if (res) {
                        this.formData = this.transObjValue(res);
                        if ([1, 12].includes(res.payType)) {
                            let obj = { label: this.$t('money'), value: 1 };
                            this.refundChannel = JSON.parse(JSON.stringify(obj));
                            this.modeOption = [JSON.parse(JSON.stringify(obj))];
                        } else if (res.payType == 2) {
                            this.refundChannel = { label: this.$t('CardPoint'), value: 2 };
                            this.modeOption = [
                                { label: this.$t('money'), value: 1 },
                                { label: this.$t('CardPoint'), value: 2 }
                            ];
                        } else if (res.payType == 6) {
                            let obj = { label: 'Apple Pay', value: 6 };
                            this.refundChannel = JSON.parse(JSON.stringify(obj));
                            this.modeOption = [JSON.parse(JSON.stringify(obj))];
                        } else if (res.payType == 13) {
                            this.modeOption = [{ label: this.$t('money'), value: 1 }];
                        }
                    }
                })
                .catch((err) => {});
        },
        transObjValue(obj) {
            Object.keys(obj).forEach((el, i) => {
                if (Object.prototype.toString.call(obj[el]) !== '[object Array]') {
                    if (obj[el] === 0) {
                        obj[el] = 0 + '';
                    } else {
                        obj[el] = obj[el] || '';
                    }
                } else {
                    obj[el].forEach((v) => {
                        this.transObjValue(v);
                    });
                }
            });
            return obj;
        },
        priceKeydpwn(e) {
            positiveIntegerFractionalPart(e, this.refundAmount);

            setTimeout(() => {
                const reg = /^\d{1,6}(\.\d{1,2})?$/;
                let price = this.refundAmount + '';
                if (!reg.test(price)) {
                    this.refundAmount = this.refundAmount.slice(0, 6);
                }
            }, 0);
        },
        priceBlur() {
            //失焦时金额格式化
            let num1 = '',
                num2 = '';
            let val = this.refundAmount + '';
            if (val && val.includes('.')) {
                num1 = val.split('.')[0];
                num2 = '.' + val.split('.')[1];
            } else if (val) {
                num1 = val;
                num2 = '';
            }
            num1 = num1.replace(/(?=\B(\d{3})+$)/g, ',');
            this.refundAmount = num1 + num2;
        },
        priceFocus() {
            let str = String(this.refundAmount);
            if (str.includes(',')) {
                this.refundAmount = str.replace(',', '');
            }
        },
        //获取退款信息
        getRefundInfo(params) {
            order_refund_info(params).then((res) => {
                if (res) {
                    this.refunInfo = res;
                    this.refundAmount = res.balanceAmount === null ? this.except100(this.formData.subTotal) : this.except100(res.balanceAmount);
                }
            });
        },
        //获取 退款原因
        getReason() {
            let data = {
                merchantId: this.userInfo.merchantId,
                type: 2
            };
            quick_online_post(data).then((res) => {
                res.push({ id: 0, name: this.$t('otherReason') });
                this.refundWayOptions = res;
            });
        },
        //退款
        onSubmit() {
            if (!this.refundReason) {
                this.$message.show({
                    title: this.$t('selectRefundReason'),
                    icon: 'none',
                    variant: 'secondary'
                });
                return;
            }
            this.$refs.refundForm.validate().then((success) => {
                if (!success) {
                    return;
                }
                let price = String(this.refundAmount).includes(',') ? this.refundAmount.replace(/,/g, '') : this.refundAmount;
                let price2num = parseFloat(price);
                let data = {
                    merchantId: this.userInfo.merchantId,
                    orderId: this.formData.orderId,
                    refundAmount: this.formatBy100(price2num),
                    refundChannel: this.channel,
                    reasonId: this.refundReason.id,
                    refundText: this.refundReason.name === this.$t('otherReason') ? this.otherRefundReason : this.refundReason.name
                };
                this.$bus.$emit('confirmModal', {
                    visible: true,
                    content:
                        this.formData.payType == 2 && this.channel == 1
                            ? this.langReplace(this.$t('cardpointRefundText'), this.refundChannel.label)
                            : this.langReplace(this.$t('refundConfirmText'), this.refundChannel.label),
                    confirmCallback: ({ hideModal, showSubmitLoading }) => {
                        showSubmitLoading(true);
                        //POS端单笔支付退款
                        if (Number(this.formData.isPos)) {
                            //判断是否是全部退款,全部退款状态给7,部分状态给当前订单状态
                            if (this.refunInfo?.balanceAmount - Number(data.refundAmount) <= 0) {
                                data.orderStatus = 7;
                            } else {
                                data.orderStatus = this.formData.orderStatus;
                            }
                            data.paymentRecordId = this.formData?.paymentVOS[0]?.id;
                            order_online_order_pos_refund(data)
                                .then((res) => {
                                    this.$store.commit('order/SET_infoData_POPUP', { visible: true, info: res });
                                    this.$bus.$emit('updateOrderList');
                                })
                                .catch(() => {
                                    this.$store.commit('order/SET_infoData_POPUP', { visible: false, info: {} });
                                })
                                .finally(() => {
                                    showSubmitLoading(false);
                                    hideModal();
                                    this.onClose();
                                });
                        } else {
                            order_refund_post(data)
                                .then((res) => {
                                    this.$store.commit('order/SET_infoData_POPUP', { visible: true, info: res });
                                    this.$bus.$emit('updateOrderList');
                                })
                                .catch(() => {
                                    this.$store.commit('order/SET_infoData_POPUP', { visible: false, info: {} });
                                })
                                .finally(() => {
                                    showSubmitLoading(false);
                                    hideModal();
                                    this.onClose();
                                });
                        }
                    }
                });
            });
        },
        onClose() {
            this.refunInfo = {};
            this.refundAmount = '';
            this.refundReason = '';
            this.otherRefundReason = '';
            this.refundOtherReason = false;
            this.refundChannel = '';
            this.visible = false;
        },
        refundOptionChange(val) {
            if (val.name === this.$t('otherReason')) {
                this.refundOtherReason = true;
            } else {
                this.refundOtherReason = false;
                this.otherRefundReason = '';
            }
        },
        //最多可退
        handleMaxReturn() {
            if (!this.refunInfo.balanceAmount) {
                this.refundAmount = this.except100(this.formData.subTotal);
            } else {
                this.refundAmount = this.except100(this.refunInfo.balanceAmount);
            }
        }
    }
};
</script>

<style lang="scss">
.aaa {
    display: flex;
    justify-content: center;
    align-items: center;
}

.bbb {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
}

.mt-half {
    margin-top: 0.5rem;
}

.refund-modal {
    .modal-lg {
        max-width: 1200px;
    }
}

.container {
    width: 100%;
    display: flex;
    justify-content: space-around;

    .left {
        margin-right: 20px;
    }

    .right {
        height: 70vh;
        overflow-x: hidden;
        overflow-y: scroll;

        .form-control {
            border: none !important;
        }

        .input-group-text {
            border: none !important;
            padding: 0.438rem 0.5rem 0.438rem 1rem !important;
        }
    }

    ::v-deep .right .col-form-label {
        color: #999999 !important;
    }

    ::v-deep #payForm .col-form-label {
        text-align: right !important;
    }
}
</style>
