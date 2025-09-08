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
                <el-tab-pane :label="$t('payFirstSetting')" name="payFirstSetting">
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
                </el-tab-pane>
                <el-tab-pane :label="$t('orderSet')" name="orderInfoPageSettings">
                    <b-row>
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
                                    <div class="mb-12">{{ $t('housecashCalculateFormula') }}</div>
                                    <div class="mb-12">{{ $t('chooseNeedPayTip') }}</div>
                                    <div>
                                        <el-select style="width: 100%" v-model="tipTypes" multiple :placeholder="$t('chooseNeedPayTip')">
                                            <el-option v-for="item in options" :key="item.value" :label="item.label" :value="item.value"></el-option>
                                        </el-select>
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
import { merchant_pos_setting_pay_first, save_merchant_pos_setting_pay_first, get_report_setting, save_report_setting } from '@/api/modules/business';
import { get_dict } from '@/api/modules/common';
import { BCard } from 'bootstrap-vue';
import { mapState } from 'vuex';
import i18n from '@/libs/i18n';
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
            activeName: 'payFirstSetting'
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    watch: {
        payFirstEnable(newVal) {
            if (!newVal) {
                this.payfirstManualOrderEnable = false;
            }
        }
    },
    created() {
        get_dict({ code: 'POS_PAY_FIRST_TYPE' }).then(({ codeValue }) => {
            this.checkOptions = codeValue;
        });
        this.getPayFirstSetting();
    },
    methods: {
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
        getReportSetting() {
            get_report_setting({ merchantId: this.merchantDetail.merchantId, settingType: 1 }).then((data) => {
                if (data?.tipTypes) {
                    this.tipTypes = JSON.parse(data.tipTypes);
                }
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
            } else {
                save_merchant_pos_setting_pay_first(data)
                    .then(() => {
                        this.$message.success();
                        this.getPayFirstSetting();
                    })
                    .finally(() => {
                        this.submitLoading = false;
                    });
            }
        },
        tabClick() {
            if (this.activeName == 'reportSeting') {
                this.getReportSetting();
            } else {
                this.getPayFirstSetting();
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

.label {
    font-size: 18px;
    font-weight: bolder;
}
.tips {
    font-size: 15px;
    margin-top: 10px;
}
</style>
