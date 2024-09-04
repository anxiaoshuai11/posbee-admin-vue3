<template>
    <div>
        <SubTitle :title="$t('serviceSetup')" class="mb-2"></SubTitle>
        <b-row>
            <b-col lg="6" md="12" sm="12" class="d-flex">
                <div>
                    <div class="label pl-28">{{ $t('payFirstSetting') }}</div>
                    <div class="tips pl-28">{{ $t('payFirstSettingTips') }}</div>
                </div>
                <b-form-checkbox v-model="payFirstEnable" name="check-button" switch inline></b-form-checkbox>
            </b-col>
        </b-row>
        <b-row class="mt-32">
            <b-col lg="6" md="12" sm="12" class="pl-28">
                <b-form-checkbox-group v-model="checked" class="pl-12" :disabled="!payFirstEnable">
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
    </div>
</template>

<script>
import { merchantPosSettingPayFirst, saveMerchantPosSettingPayFirst } from '@/api/modules/business';
import { getDict } from '@/api/modules/common';
import { mapState } from 'vuex';
export default {
    data() {
        return {
            payFirstEnable: false,
            //已被选中
            checked: [],
            checkOptions: [],
            submitLoading: false
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    watch: {
        checked(newVal) {
            console.log('=====nbewVAL', newVal);
        }
    },
    created() {
        getDict({ code: 'POS_PAY_FIRST_TYPE' }).then(({ codeValue }) => {
            this.checkOptions = codeValue;
        });
        this.getPayFirstSetting();
    },
    methods: {
        getPayFirstSetting() {
            let params = {
                merchantId: this.merchantDetail.merchantId
            };
            merchantPosSettingPayFirst(params).then((res) => {
                let payFirstSetting = res.payFirstSetting ? JSON.parse(res.payFirstSetting) : res.payFirstSetting;
                this.payFirstEnable = res.payFirstEnable === 1;
                for (let key in payFirstSetting) {
                    if (payFirstSetting[key]) {
                        this.checked.push(key);
                    }
                }
            });
        },
        submitFun() {
            if (this.submitLoading) {
                return;
            }
            this.submitLoading = true;
            let payFirstSetting = {};
            this.checkOptions.map((item) => {
                payFirstSetting[item.value] = this.checked.includes(item.value);
            });
            let data = {
                merchantId: this.merchantDetail.merchantId,
                payFirstEnable: this.payFirstEnable ? 1 : 0,
                payFirstSetting: JSON.stringify(payFirstSetting)
            };

            saveMerchantPosSettingPayFirst(data)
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
    font-size: 14px;
    margin-top: 10px;
}
</style>
