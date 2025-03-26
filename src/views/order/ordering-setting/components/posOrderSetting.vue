<template>
    <div class="posOrder">
        <div class="default-card mt-1 p-40 p-sm-32 p-xs-28">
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
                defaultSwitch="orderSuccessSwitch"
                :defaultHTML="contents"
                :title="$t('posOrderCallWarn')"
                :defaultVariable="['restaurant_name', 'customer_name', 'merchant_table_number']"
                @saveBtn="(val) => saveBtn(val, 'orderSuccess')"
            ></SmsTemplate>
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
            data: {
                posOrderNoticeEnable: false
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
                this.contents = res.posOrderNoticeContent;
                this.switchs = res.posOrderNoticeEnable == 1;
            });
        },
        saveBtn(val) {
            let param = this.deepClone(this.data);
            param.posOrderNoticeContent = val.submitText;
            param.posOrderNoticeEnable = this.switchs ? 1 : 0;
            order_base_post(param).then((res) => {
                this.$message.success();
                this.init();
            });
        },
        switchChange(val) {
            let param = this.deepClone(this.data);
            param.posOrderNoticeEnable = this.switchs ? 1 : 0;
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
