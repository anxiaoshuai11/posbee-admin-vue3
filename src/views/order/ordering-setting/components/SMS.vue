<template>
    <div>
        <!--客户下单成功后，自动发送该信息-->
        <SmsTemplate id="orderSuccess" smsId="orderSuccess" class="smsPosition" :defaultSwitch="orderSuccessSwitch"
            :defaultHTML="SMSsetting.inviteEnSms" :title="$t('template.orderSuccess')"
            :defaultVariable="['merchant_name', 'consignee']" @saveBtn="(val) => saveBtn(val, 'orderSuccess')"
            @switchChange="(val) => switchChange(val, 'orderSuccess')">
        </SmsTemplate>
        <!--自提/车道自提：订单已准备就绪，自动发送信息-->
        <SmsTemplate id="orderReady" smsId="orderReady" class="mt-12 smsPosition" :defaultSwitch="orderReadySwitch"
            :defaultHTML="SMSsetting.inviteEnSms" :title="$t('template.orderReady')"
            :defaultVariable="['merchant_name', 'consignee']" @saveBtn="(val) => saveBtn(val, 'orderReady')"
            @switchChange="(val) => switchChange(val, 'orderReady')">
        </SmsTemplate>
    </div>
</template>
<script>
import {
    online_sms_content,
    pickup_sms_content,
    online_sms_enable,
    pickup_sms_enable
} from '@/api/modules/order'
import { mapState } from 'vuex'
export default {
    data() {
        return {
            orderSuccessSwitch: false,
            orderReadySwitch: false,
            //服务的获取的页面配置
            SMSsetting: {},
        };
    },
    computed: {
        ...mapState('user', ['userInfo'])
    },
    methods: {
        saveBtn(val, type) {
            console.log(val, type, '>>>>???');
            if (!val.submitText.trim()) {
                return
            }
            let data = {
                merchantId: this.userInfo.merchantId,
                text: val.submitText || ''
            }
            if (type === 'orderSuccess') {
                //客户下单成功
                online_sms_content(data).then(res => {
                    this.$message.success()
                })
            } else if (type === 'orderReady') {
                //自提/车道自提
                pickup_sms_content(data).then(res => {
                    this.$message.success()
                })
            }

        },
        //开关
        switchChange(val, type) {
            const { merchantId } = this.userInfo
            if (type === 'orderSuccess') {
                //客户下单成功 开关状态
                online_sms_enable(merchantId).then(res => {
                    this.$message.success()
                }).catch(err => {
                    this.orderSuccessSwitch = !val.switch
                })
            } else if (type === 'orderReady') {
                //自提/车道自提 开关状态
                pickup_sms_enable(merchantId).then(res => {
                    this.$message.success()
                }).catch(err => {
                    this.orderReadySwitch = !val.switch
                })
            }
        }
    }
}
</script>