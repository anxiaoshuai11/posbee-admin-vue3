<template>
    <div class="posOrder">
        <div class="mt-1 p-40 p-sm-32 p-xs-28">
            <LineTitle :title="$t('posOrderCallSetting')"></LineTitle>
            <div class="posOrder-callSetting mt-1">
                <div>{{ $t('posSupportCall') }}</div>
                <el-switch v-model="switchs" active-color="#00e574" class="switchs" @change="switchChange"></el-switch>
            </div>
            <div class="mt-1 posOrder-placeholder">{{ $t('posCallPlaceholder') }}</div>
            <SmsTemplate
                id="posOrderSms"
                :showSwitch="false"
                smsId="posOrderSms"
                class="smsPosition"
                :defaultHTML="contents"
                :title="$t('posOrderCallWarn')"
                :defaultVariable="['restaurant_name', 'customer_name', 'merchant_table_number']"
                @saveBtn="(val) => saveBtn(val, '1')"
            ></SmsTemplate>
            <!--            <SmsTemplate
                id="posOrderSms"
                :showSwitch="true"
                :defaultSwitch="data.posOrderSuccessEnable"
                smsId="posOrderSms"
                class="smsPosition"
                :defaultHTML="successContens"
                :title="$t('orderCompletion')"
                :defaultVariable="['restaurant_name', 'customer_name', 'merchant_address', 'online_Ordering_url']"
                @saveBtn="(val) => saveBtn(val, '2')"
                @switchChange="(val) => saveBtn(val, '2')"
            >
                <template #top>
                    <div class="mt-1 posOrder-placeholder" style="margin-bottom: 20px">{{ $t('orderCompletionTip') }}</div>
                </template>
            </SmsTemplate>-->
        </div>
    </div>
</template>
<script>
import { order_base_get, order_base_post } from '@/api/modules/order';
import { mapState } from 'vuex';
export default {
    data() {
        return {
            switchs: false,
            contents: '',
            successContens: '',
            data: {
                posOrderNoticeEnable: false,
                posOrderSuccessEnable: false
            }
        };
    },
    mounted() {
        this.init();
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    methods: {
        init() {
            let params = {
                merchantId: this.merchantDetail.merchantId
            };
            order_base_get(params).then((res) => {
                this.data = res;
                this.data.posOrderSuccessEnable = res.posOrderSuccessEnable == 1;
                this.contents = res.posOrderNoticeContent;
                this.switchs = res.posOrderNoticeEnable == 1;
                this.successContens = res.posOrderSuccessContent;
            });
        },
        saveBtn(val, type) {
            let param = this.deepClone(this.data);
            if (type == '1') {
                param.posOrderNoticeContent = val.submitText;
                param.posOrderNoticeEnable = this.switchs ? 1 : 0;
                param.posOrderSuccessEnable = this.data.posOrderSuccessEnable ? 1 : 0;
            } else {
                param.posOrderSuccessContent = val?.submitText;
                const type = this.data.posOrderSuccessEnable ? 1 : 0;
                param.posOrderSuccessEnable = val.editorHTML ? type : val.switch ? 1 : 0;
            }
            order_base_post(param).then((res) => {
                this.$message.success();
                this.init();
            });
        },
        switchChange(val) {
            let param = this.deepClone(this.data);
            param.posOrderNoticeEnable = this.switchs ? 1 : 0;
            param.posOrderSuccessEnable = this.data.posOrderSuccessEnable ? 1 : 0;
            order_base_post(param).then((res) => {
                this.$message.success();
                this.init();
            });
        }
    }
};
</script>
<style lang="scss" scoped>
.posOrder {
    &-callSetting {
        display: flex;
        .switchs {
            margin-left: 15px;
        }
    }

    &-placeholder {
        color: #a2a2a2;
    }

    .smsPosition {
        padding-left: 0;
    }
}
</style>
