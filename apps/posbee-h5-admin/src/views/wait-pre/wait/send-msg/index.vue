<template>
    <div>
        <!--餐桌准备需要更多时间，发送该消息-->
        <SmsTemplate
            id="moreTime"
            class="mt-12 waitMsgPosition"
            smsId="moreTime"
            :defaultSwitch="false"
            :defaultHTML="SMSsetting.moreTimeEnSms"
            :showSwitch="false"
            :title="$t('template.moreTime')"
            :defaultVariable="['merchant_name', 'customer_name', 'people_num']"
            @saveBtn="(val) => saveBtn(val, 'moreTime')"
        ></SmsTemplate>
    </div>
</template>

<script>
import { mapState } from 'vuex';
import { wait_sms_notice, wait_sms_more_time } from '@/api/modules/wait';
import { pagePosition } from '@/mixins/pagePosition';

export default {
    components: {},
    mixins: [pagePosition],
    data() {
        return {
            //保存html
            SMSsetting: {}
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    mounted() {
        this.getWaitNotice();
    },
    methods: {
        getWaitNotice() {
            wait_sms_notice({
                merchantId: this.merchantDetail.merchantId
            }).then((res) => {
                this.SMSsetting = res || {};
            });
        },
        saveBtn(val, type) {
            if (!val.submitText.trim()) {
                return;
            }
            let params = {
                merchantId: this.merchantDetail.merchantId,
                text: val.submitText || ''
                // htmlText: val.editorHTML
            };
            if (type === 'moreTime') {
                wait_sms_more_time(params).then(() => {
                    this.$message.success();
                });
            }
        }
    }
};
</script>

<style lang="scss" scoped>
::v-deep .input-group-text {
    color: #999999;
}
</style>
