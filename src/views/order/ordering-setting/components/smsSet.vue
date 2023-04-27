<template>
    <div>
        <!--客户下单成功后，自动发送该信息-->
        <SmsTemplate id="orderSuccess" smsId="orderSuccess" class="smsPosition" :defaultSwitch="orderSuccessSwitch"
            :defaultHTML="SMSsetting.inviteEnSms" :title="$t('template.orderSuccess')"
            :defaultVariable="['merchant_name', 'customer_name']"
            @saveBtn="(val) => saveBtn(val, 'orderSuccess')" @switchChange="(val) => switchChange(val, 'orderSuccess')">
        </SmsTemplate>
        <!--自提/车道自提：订单已准备就绪，自动发送信息-->
        <SmsTemplate id="orderReady" smsId="orderReady" class="smsPosition" :defaultSwitch="orderReadySwitch"
            :defaultHTML="SMSsetting.inviteEnSms" :title="$t('template.orderReady')"
            :defaultVariable="['merchant_name', 'consignee']"
            @saveBtn="(val) => saveBtn(val, 'orderReady')" @switchChange="(val) => switchChange(val, 'orderReady')">
        </SmsTemplate>
    </div>
</template>
<script>
export default {
    data() {
        return {
            orderSuccessSwitch: false,
            orderReadySwitch: false,
            //服务的获取的页面配置
            SMSsetting: {},
        };
    },
}
</script>