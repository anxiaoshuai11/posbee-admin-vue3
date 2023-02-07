<template>
  <div>
    <!--排队取号成功后，自动发送该信息-->
    <SmsTemplate
      id="takeNum"
      :defaultSwitch="takeNumSwitch"
      title="排队取号成功后，自动发送该信息"
      :defaultVariable="['merchant_name', 'customer_name', 'wait_num', 'invite_url']"
      @saveBtn="(val) => saveBtn(val, 'takeNum')"
      @switchChange="(val) => switchChange(val, 'takeNum')">
    </SmsTemplate>
    <!--等位过号，自动发送该信息-->
    <SmsTemplate
      id="waitPass"
      :defaultSwitch="waitPassSwitch"
      title="等位过号，自动发送该信息"
      :defaultVariable="['merchant_name', 'customer_name', 'wait_num', 'invite_url']"
      @saveBtn="(val) => saveBtn(val, 'waitPass')"
      @switchChange="(val) => switchChange(val, 'waitPass')">
    </SmsTemplate>
    <!--客户取消等位订单，自动发送该信息-->
    <SmsTemplate
      id="customerCancel"
      :defaultSwitch="customerCancelSwitch"
      title="客户取消等位订单，自动发送该信息"
      :defaultVariable="['merchant_name', 'customer_name', 'wait_num']"
      @saveBtn="(val) => saveBtn(val, 'customerCancel')"
      @switchChange="(val) => switchChange(val, 'customerCancel')">
    </SmsTemplate>

    <!--商家删除等位订单，自动发送该信息-->
    <SmsTemplate
      id="merchantDelete"
      :defaultSwitch="merchantDeleteSwitch"
      title="商家删除等位订单，自动发送该信息"
      :defaultVariable="['merchant_name', 'customer_name', 'wait_num']"
      @saveBtn="(val) => saveBtn(val, 'merchantDelete')"
      @switchChange="(val) => switchChange(val, 'merchantDelete')">
    </SmsTemplate>

    <!--已签到，自动发送该信息-->
    <SmsTemplate
      id="signIn"
      :defaultSwitch="signInSwitch"
      title="已签到，自动发送该信息"
      :defaultVariable="['merchant_name', 'customer_name', 'wait_num', 'feedback_url']"
      @saveBtn="(val) => saveBtn(val, 'signIn')"
      @switchChange="(val) => switchChange(val, 'signIn')">
    </SmsTemplate>

    <!--已入座，自动发送该信息-->
    <SmsTemplate
      id="seat"
      :defaultSwitch="seatSwitch"
      title="已入座，自动发送该信息"
      :defaultVariable="['merchant_name', 'customer_name', 'wait_num', 'table_num']"
      @saveBtn="(val) => saveBtn(val, 'seat')"
      @switchChange="(val) => switchChange(val, 'seat')">
    </SmsTemplate>
    <!--已入座，自动发送该信息-->
    <SmsTemplate
      id="seatTime"
      :defaultSwitch="seatTimeSwitch"
      title="入座一段时间后，自动发送该信息"
      :defaultVariable="['merchant_name', 'customer_name', 'wait_num', 'table_num']"
      @saveBtn="(val) => saveBtn(val, 'seatTime')"
      @switchChange="(val) => switchChange(val, 'seat')">
    </SmsTemplate>
  </div>
</template>

<script>
  import SmsTemplate from '@/components/SmsTemplate/SmsTemplate'
  import {mapState} from 'vuex'
  import {
    all_wait_sms,
    wait_sms_invite,
    wait_sms_invite_content,
    wait_sms_noshow,
    wait_sms_noshow_content,
    wait_sms_leave_enable,
    wait_sms_leave_content,
    wait_sms_admin_cancel_enable,
    wait_sms_admin_cancel_content,
    wait_sms_checkin_enable,
    wait_sms_checkin_content,
    wait_sms_seat_enable,
    wait_sms_seat_content,
    wait_sms_feedback,
    wait_sms_feedback_enable,
    wait_sms_feedback_content
} from '@/api/modules/wait'

  export default {
    components: {
      SmsTemplate
    },
    data() {
      return {
        smsSwitch: true,
        takeNumSwitch: false,
        waitPassSwitch: false,
        customerCancelSwitch: false,
        merchantDeleteSwitch: false,
        signInSwitch: false,
        seatSwitch: false,
        seatTimeSwitch: false
      }
    },
    computed: {
      ...mapState('user', ['userInfo'])
    },
    created() {
      this.getWaitSMSinvite()
    },
    methods: {
      saveBtn(val, type) {
        if(!val.submitText.trim()) {
          return
        }
        let params = {
          merchantId: this.userInfo.merchantId,
          text: val.submitText || ''
        }
        if(type === 'takeNum') {
          //排队取号成功后，自动发送该信息
          wait_sms_invite_content(params).then(() => {
            this.$message.success()
          })
        }else if(type === 'waitPass') {
          //等位过号，自动发送该信息
          wait_sms_noshow_content(params).then(() => {
            this.$message.success()
          })
        }else if (type === 'customerCancel') {
          wait_sms_leave_content(params).then(() => {
            this.$message.success()
          })
        }else if(type === 'merchantDelete') {
          wait_sms_admin_cancel_content(params).then(() => {
            this.$message.success()
          })
        }else if(type === 'signIn')  {
          wait_sms_checkin_content(params).then(() => {
            this.$message.success()
          })
        }else if(type === 'seat') {
          wait_sms_seat_content(params).then(() => {
            this.$message.success()
          })
        }else if(type === 'seatTime') {
          params = {
            ...params,
            feedbackTime: Date.now()
          }
          wait_sms_feedback_content(params).then(() => {
            this.$message.success()
          })
        }
      },
      //开关
      switchChange(val, type) {
        const {merchantId} = this.userInfo
        if(type === 'takeNum') {
          wait_sms_invite(merchantId).then(() => {
            this.$message.success()
          }).catch(err => {
            this.takeNumSwitch = !val.switch
          })
        }else if(type === 'waitPass') {
          wait_sms_noshow(merchantId).then(() => {
            this.$message.success()
          }).catch(err => {
            this.waitPassSwitch = !val.switch
          })
        }else if (type === 'customerCancel') {
          wait_sms_leave_enable(merchantId).then(() => {
            this.$message.success()
          }).catch(err => {
            this.customerCancelSwitch = !val.switch
          })
        }else if(type === 'merchantDelete') {
          wait_sms_admin_cancel_enable(merchantId).then(() => {
            this.$message.success()
          }).catch(err => {
            this.merchantDeleteSwitch = !val.switch
          })
        }else if(type === 'signIn')  {
          wait_sms_checkin_enable(merchantId).then(() => {
            this.$message.success()
          }).catch(err => {
            this.signInSwitch = !val.switch
          })
        }else if (type === 'seat') {
          wait_sms_seat_enable(merchantId).then(() => {
            this.$message.success()
          }).catch(err => {
            this.seatSwitch = !val.switch
          })
        }else if(type === 'seatTime') {
          wait_sms_feedback_enable(merchantId).then(() => {
            this.$message.success()
          }).catch(() => {
            this.seatTimeSwitch = !val.switch
          })
        }
      },
      //059123163339  3米3
      getWaitSMSinvite() {
        const {merchantId} = this.userInfo
        all_wait_sms(merchantId).then(res => {

        }).catch(err => {

        })
      }
    }
  }

</script>

<style lang="scss" scoped>

</style>
