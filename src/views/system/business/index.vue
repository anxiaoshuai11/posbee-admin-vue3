<template>
    <div>
        <SubTitle :title="$t('serviceSetup')" class="mb-2"></SubTitle>
        <b-card>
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
            <b-row class="mt-40">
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
            <b-row class="mt-32 pl-28">
                <b-col>
                    <SubmitButton class="px-32" variant="primary" :loading="submitLoading" @click="submitFun" text="保存" />
                </b-col>
            </b-row>
        </b-card>
    </div>
</template>

<script>
import { merchant_pos_setting_pay_first, save_merchant_pos_setting_pay_first } from '@/api/modules/business';
import { get_dict } from '@/api/modules/common';
import { BCard } from 'bootstrap-vue';
import { mapState } from 'vuex';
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
            orderChecked: []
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

            save_merchant_pos_setting_pay_first(data)
                .then(() => {
                    this.$message.success();
                    this.getPayFirstSetting();
                })
                .finally(() => {
                    this.submitLoading = false;
                });
        }
    }
};
</script>

<style lang="scss" scoped>
.label {
    font-size: 18px;
    font-weight: bolder;
}
.tips {
    font-size: 15px;
    margin-top: 10px;
}
</style>
