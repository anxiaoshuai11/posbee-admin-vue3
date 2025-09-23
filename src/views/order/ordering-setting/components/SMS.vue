<template>
    <div>
        <!--客户下单成功后，自动发送该信息-->
        <SmsTemplate
            id="orderSuccess"
            smsId="orderSuccess"
            class="smsPosition"
            :defaultSwitch="orderSuccessSwitch"
            :defaultHTML="SMSsetting.confirmSmsContent"
            :title="$t('template.orderSuccess')"
            :defaultVariable="['merchant_name', 'consignee', 'online_url']"
            @saveBtn="(val) => saveBtn(val, 'orderSuccess')"
            @switchChange="(val) => switchChange(val, 'orderSuccess')"
        ></SmsTemplate>
        <!--自提/车道自提：订单已准备就绪，自动发送信息-->
        <SmsTemplate
            id="orderReady"
            smsId="orderReady"
            class="mt-12 smsPosition"
            :defaultSwitch="orderReadySwitch"
            :defaultHTML="SMSsetting.pickupReadySmsContent"
            :title="$t('template.orderReady')"
            :defaultVariable="['merchant_name', 'consignee', 'order_number']"
            @saveBtn="(val) => saveBtn(val, 'orderReady')"
            @switchChange="(val) => switchChange(val, 'orderReady')"
        ></SmsTemplate>
    </div>
</template>
<script>
import { online_sms_content, pickup_sms_content, online_sms_enable, pickup_sms_enable, online_setting_get } from '@/api/modules/order';
import { mapState } from 'vuex';
export default {
    data() {
        return {
            orderSuccessSwitch: false,
            orderReadySwitch: false,
            //服务的获取的页面配置
            SMSsetting: {}
        };
    },
    computed: {
        ...mapState('user', ['userInfo'])
    },
    created() {
        this.getSms();
    },
    methods: {
        getSms() {
            let params = {
                merchantId: this.userInfo.merchantId
            };
            online_setting_get(params).then((res) => {
                if (res.onlineOrderSmsSettingVO) {
                    let { onlineOrderSmsSettingVO } = res;
                    this.SMSsetting = onlineOrderSmsSettingVO;
                    this.orderSuccessSwitch = onlineOrderSmsSettingVO.confirmSmsEnable === 1;
                    this.orderReadySwitch = onlineOrderSmsSettingVO.pickupReadySmsEnable === 1;
                }
            });
        },
        saveBtn(val, type) {
            if (!val.submitText.trim()) {
                return;
            }
            let data = {
                merchantId: this.userInfo.merchantId,
                content: val.submitText?.replace(/[\u200B-\u200D\uFEFF]/g, '') || ''
            };

            if (type === 'orderSuccess') {
                //客户下单成功
                online_sms_content(data).then((res) => {
                    this.$message.success();
                });
            } else if (type === 'orderReady') {
                //自提/车道自提
                pickup_sms_content(data).then((res) => {
                    this.$message.success();
                });
            }
        },
        //开关
        switchChange(val, type) {
            const { merchantId } = this.userInfo;
            if (type === 'orderSuccess') {
                //客户下单成功 开关状态
                online_sms_enable(merchantId)
                    .then((res) => {
                        this.$message.success();
                    })
                    .catch((err) => {
                        this.orderSuccessSwitch = !val.switch;
                    });
            } else if (type === 'orderReady') {
                //自提/车道自提 开关状态
                pickup_sms_enable(merchantId)
                    .then((res) => {
                        this.$message.success();
                    })
                    .catch((err) => {
                        this.orderReadySwitch = !val.switch;
                    });
            }
        }
    }
};
</script>
