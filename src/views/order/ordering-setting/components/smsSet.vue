<template>
    <div>
        <!--客户下单成功后，自动发送该信息-->
        <SmsTemplate id="takeNum" smsId="takeNum" class="smsPosition" :defaultSwitch="takeNumSwitch"
            :defaultHTML="SMSsetting.inviteEnSms" :title="$t('template.orderSuccess')"
            :defaultVariable="['merchant_name', 'customer_name', 'wait_num', 'invite_url']"
            @saveBtn="(val) => saveBtn(val, 'takeNum')" @switchChange="(val) => switchChange(val, 'takeNum')">
        </SmsTemplate>
    </div>
</template>
<script>
export default {
    data() {
        return {
            takeNumSwitch: false,
        };
    },
}
</script>