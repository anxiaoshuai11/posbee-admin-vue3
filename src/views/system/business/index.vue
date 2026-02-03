<template>
    <div>
        <b-card style="min-height: calc(100vh - 200px)">
            <b-row class="pl-28">
                <b-col cols="10">
                    <SubTitle :title="$t('serviceSetup')" class="mb-2"></SubTitle>
                </b-col>
                <b-col cols="2" style="text-align: right">
                    <SubmitButton class="px-32" variant="primary" :loading="submitLoading" @click="submitFun" />
                </b-col>
            </b-row>
            <div class="line"></div>
            <el-tabs :tab-position="'left'" class="mt-20" v-model="activeName" @tab-click="tabClick">
                <!-- 订单设置 -->
                <el-tab-pane :label="$t('orderSet')" name="orderInfoPageSettings">
                    <b-row>
                        <b-col lg="6" md="12" sm="12">
                            <div class="d-flex align-items-center">
                                <div class="label pl-28 mr-36">{{ $t('payFirstSetting') }}</div>
                                <b-form-checkbox v-model="payFirstEnable" name="check-button" switch inline></b-form-checkbox>
                            </div>
                            <div class="d-flex align-items-center mt-12">
                                <div class="tips pl-28 mr-36">{{ $t('compatibleOrderingMode') }}</div>
                                <b-form-checkbox v-model="payfirstManualOrderEnable" name="check-button" switch inline></b-form-checkbox>
                            </div>
                        </b-col>
                    </b-row>
                    <b-row class="mt-12">
                        <b-col lg="6" md="12" sm="12" class="pl-28">
                            <b-form-checkbox-group v-model="checked" class="pl-12" :disabled="!payFirstEnable">
                                <div v-for="item in checkOptions" :key="item.value" class="mt-12">
                                    <b-form-checkbox :value="item.value">{{ item.label }}</b-form-checkbox>
                                </div>
                            </b-form-checkbox-group>
                        </b-col>
                    </b-row>
                    <b-row class="mt-12">
                        <b-col lg="6" md="12" sm="12" class="d-flex">
                            <div>
                                <div class="label pl-28 mr-36">{{ $t('orderInfoPageSettings') }}</div>
                                <div class="tips pl-28 mr-36">{{ $t('selectedOrderPageOrders') }}</div>
                            </div>
                            <b-form-checkbox v-model="orderEnterEnable" name="check-button" switch inline></b-form-checkbox>
                        </b-col>
                    </b-row>
                    <b-row class="mt-12">
                        <b-col lg="6" md="12" sm="12" class="pl-28">
                            <b-form-checkbox-group v-model="orderChecked" class="pl-12" :disabled="!orderEnterEnable">
                                <div v-for="item in checkOptions" :key="item.value" class="mt-12">
                                    <b-form-checkbox :value="item.value">{{ item.label }}</b-form-checkbox>
                                </div>
                            </b-form-checkbox-group>
                        </b-col>
                    </b-row>
                </el-tab-pane>
                <!-- 结账设置 -->
                <el-tab-pane :label="$t('checkoutSettings')" name="checkoutSettings">
                    <b-row>
                        <b-col lg="6" md="12" sm="12">
                            <div class="d-flex align-items-center">
                                <div class="label pl-28 mr-36">{{ $t('payAndMember') }}</div>
                                <b-form-checkbox v-model="pointParams.paymentToVipEnable" name="check-button" switch inline :value="1" :unchecked-value="0"></b-form-checkbox>
                            </div>
                        </b-col>
                    </b-row>
                    <div class="pl-28 mr-36 mt-20 mb-8" style="font-size: 15px">{{ $t('registeredMemberTitle') }}</div>
                    <small class="pl-28 mr-36">{{ $t('registeredMemberTip') }}</small>
                    <b-row class="mt-20">
                        <div class="pl-40 mr-36">
                            <validation-observer ref="form">
                                <validation-provider #default="{ errors }" :name="$t('firstSendPoints')" rules="required|postiveinteger|between:0,9999">
                                    <b-form-group :label="$t('firstSendPoints')" label-for="paymentToVipFirstBonusNum" label-cols-md="5" style="width: 320px">
                                        <b-input-group id="paymentToVipFirstBonusNum">
                                            <b-form-input
                                                maxlength="4"
                                                v-model="pointParams.paymentToVipFirstBonusNum"
                                                :class="errors.length > 0 ? 'is-invalid' : null"
                                                :placeholder="$t('firstSendPoints')"
                                            />
                                            <b-input-group-append is-text>{{ $t('integral') }}</b-input-group-append>
                                        </b-input-group>
                                        <small class="text-danger">{{ errors[0] }}</small>
                                    </b-form-group>
                                </validation-provider>
                            </validation-observer>
                        </div>
                    </b-row>
                </el-tab-pane>
                <!-- 报表设置 -->
                <el-tab-pane :label="$t('reportSeting')" name="reportSeting">
                    <b-table-simple>
                        <b-thead>
                            <b-tr>
                                <b-th>{{ $t('businessModules') }}</b-th>
                                <b-th>{{ $t('setOption') }}</b-th>
                                <b-th></b-th>
                            </b-tr>
                        </b-thead>
                        <b-tbody>
                            <b-tr>
                                <b-td>{{ $t('reportSeting') }}</b-td>
                                <b-td>{{ $t('housecashCalculate') }}</b-td>
                                <b-td>
                                    <div class="mb-12">{{ $t('cashReceivedMinusTip') }}</div>
                                    <div class="mb-12">{{ $t('chooseNeedPayTip') }}</div>
                                    <div>
                                        <p-select style="width: 100%" v-model="tipTypes" multiple :placeholder="$t('chooseNeedPayTip')">
                                            <p-option v-for="item in options" :key="item.value" :label="item.label" :value="item.value"></p-option>
                                        </p-select>
                                    </div>
                                </b-td>
                            </b-tr>
                        </b-tbody>
                    </b-table-simple>
                </el-tab-pane>
            </el-tabs>
        </b-card>
    </div>
</template>

<script>
import { merchant_pos_setting_pay_first, save_merchant_pos_setting_pay_first, get_report_setting, save_report_setting, get_points_setting, save_points_setting } from '@/api/modules/business';
import { get_dict } from '@/api/modules/common';
import { BCard } from 'bootstrap-vue';
import { mapState } from 'vuex';
import i18n from '@/libs/i18n';
import { language_dingstyle_map } from '@/api/modules/language';
export default {
    data() {
        return {
            payFirstEnable: false,
            payfirstManualOrderEnable: false,
            //已被选中
            checked: [],
            checkOptions: [],
            submitLoading: false,
            //订单
            orderEnterEnable: false,
            orderChecked: [],
            options: [
                {
                    value: 1,
                    label: i18n.t('cashTips')
                },
                {
                    value: 2,
                    label: i18n.t('cardTip')
                },
                {
                    value: 3,
                    label: i18n.t('cashGratuity')
                },
                {
                    value: 4,
                    label: i18n.t('cardGratuity')
                },
                {
                    value: 5,
                    label: i18n.t('giftCardTip')
                },
                {
                    value: 6,
                    label: i18n.t('onlineTip')
                },
                {
                    value: 7,
                    label: i18n.t('thirdTip')
                },
                {
                    value: 8,
                    label: i18n.t('diyPaymentTip')
                },
                {
                    value: 9,
                    label: i18n.t('serviceFeeSetItem')
                }
            ],
            tipTypes: [1, 2, 3, 4, 9],
            activeName: 'orderInfoPageSettings',
            pointParams: {
                paymentToVipEnable: 0,
                paymentToVipFirstBonusNum: 0
            }
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail', 'currentOrganization']),
        organizationId() {
            //如果是免密登录，currentOrganization中就不会有organizationId，只能取merchantDetail中的
            return this.currentOrganization?.organizationId || this.merchantDetail.organizationId;
        }
    },
    watch: {
        payFirstEnable(newVal) {
            if (!newVal) {
                this.payfirstManualOrderEnable = false;
            }
        }
    },
    created() {
        this.getCheckOptions();
        this.getPayFirstSetting();
    },
    methods: {
        //获取就餐方式多语言
        async getCheckOptions() {
            const [res1, res2] = await Promise.all([language_dingstyle_map(this.merchantDetail.merchantId), get_dict({ code: 'POS_PAY_FIRST_TYPE' })]);

            Object.keys(res1).forEach((key) => {
                //将对应key对应  通过全部小写来判断
                let newKey = key + 'Enable';
                res2.codeValue.forEach((item) => {
                    if (item.value.toLowerCase() == newKey.toLowerCase()) {
                        item.label = res1[key];
                    }
                });
            });
            this.checkOptions = res2.codeValue;
        },
        // 支付设置的接口
        getPayFirstSetting() {
            let params = {
                merchantId: this.merchantDetail.merchantId
            };
            merchant_pos_setting_pay_first(params).then((res) => {
                let payFirstSetting = res.payFirstSetting ? JSON.parse(res.payFirstSetting) : res.payFirstSetting;
                let orderEnterSetting = res.orderEnterSetting ? JSON.parse(res.orderEnterSetting) : res.orderEnterSetting;
                this.payFirstEnable = res.payFirstEnable === 1;
                this.payfirstManualOrderEnable = res.payfirstManualOrderEnable === 1;
                this.orderEnterEnable = res.orderEnterEnable === 1;
                const checkedList = [],
                    orderChecked = [];
                for (let key in payFirstSetting) {
                    if (payFirstSetting[key]) {
                        checkedList.push(key);
                    }
                }

                //订单
                for (let key in orderEnterSetting) {
                    if (orderEnterSetting[key]) {
                        orderChecked.push(key);
                    }
                }
                this.checked = checkedList;
                this.orderChecked = orderChecked;
            });
        },
        // 报表设置的接口
        getReportSetting() {
            get_report_setting({ merchantId: this.merchantDetail.merchantId, settingType: 1 }).then((data) => {
                if (data?.tipTypes) {
                    this.tipTypes = JSON.parse(data.tipTypes);
                }
            });
        },
        // 结账设置的接口
        getCheckOutSetting() {
            get_points_setting({ merchantId: this.merchantDetail.merchantId, organizationId: this.organizationId }).then((data) => {
                const { paymentToVipEnable, paymentToVipFirstBonusNum, earnNum, redeemNum } = data;
                this.pointParams = { paymentToVipEnable, paymentToVipFirstBonusNum, earnNum, redeemNum };
            });
        },
        submitFun() {
            if (this.submitLoading) {
                return;
            }
            this.submitLoading = true;
            let payFirstSetting = {};
            let orderEnterSetting = {};
            this.checkOptions.map((item) => {
                payFirstSetting[item.value] = this.checked.includes(item.value);
                orderEnterSetting[item.value] = this.orderChecked.includes(item.value);
            });
            let data = {
                merchantId: this.merchantDetail.merchantId,
                payFirstEnable: this.payFirstEnable ? 1 : 0,
                payFirstSetting: JSON.stringify(payFirstSetting),
                payfirstManualOrderEnable: this.payfirstManualOrderEnable ? 1 : 0,
                orderEnterEnable: this.orderEnterEnable ? 1 : 0,
                orderEnterSetting: JSON.stringify(orderEnterSetting)
            };
            // 报表设置
            if (this.activeName == 'reportSeting') {
                save_report_setting({
                    merchantId: this.merchantDetail.merchantId,
                    tipTypes: JSON.stringify(this.tipTypes)
                })
                    .then(() => {
                        this.$message.success();
                    })
                    .finally(() => {
                        this.submitLoading = false;
                    });
            } else if (this.activeName == 'orderInfoPageSettings') {
                save_merchant_pos_setting_pay_first(data)
                    .then(() => {
                        this.$message.success();
                        this.getPayFirstSetting();
                    })
                    .finally(() => {
                        this.submitLoading = false;
                    });
            } else if (this.activeName == 'checkoutSettings') {
                this.$refs.form.validate().then(async (success) => {
                    if (success) {
                        save_points_setting({
                            merchantId: this.merchantDetail.merchantId,
                            organizationId: this.organizationId,
                            ...this.pointParams
                        })
                            .then(() => {
                                this.$message.success();
                                this.getCheckOutSetting();
                            })
                            .finally(() => {
                                this.submitLoading = false;
                            });
                    } else {
                        this.submitLoading = false;
                    }
                });
            }
        },
        tabClick() {
            if (this.activeName == 'reportSeting') {
                this.getReportSetting();
            } else if (this.activeName == 'orderInfoPageSettings') {
                this.getPayFirstSetting();
            } else if (this.activeName == 'checkoutSettings') {
                this.getCheckOutSetting();
            }
        }
    }
};
</script>
<style lang="scss" scoped>
::v-deep .el-tabs__item {
    height: 60px;
    line-height: 60px;
}

.input-group-text {
    color: #999;
}

.label {
    font-size: 18px;
    font-weight: bolder;
}
.tips {
    font-size: 15px;
    margin-top: 10px;
}
</style>
