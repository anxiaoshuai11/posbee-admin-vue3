<template>
  <div>
    <!--排队取号成功后，自动发送该信息-->
    <SmsTemplate
      id="takeNum"
      smsId="takeNum"
      class="smsPosition"
      :defaultSwitch="takeNumSwitch"
      :defaultHTML="SMSsetting.inviteEnSmsHtml"
      title="排队取号成功后，自动发送该信息"
      :defaultVariable="['merchant_name', 'customer_name', 'wait_num', 'invite_url']"
      @saveBtn="(val) => saveBtn(val, 'takeNum')"
      @switchChange="(val) => switchChange(val, 'takeNum')">
    </SmsTemplate>
    <!--等位过号，自动发送该信息-->
    <SmsTemplate
      id="waitPass"
      smsId="waitPass"
      class="mt-12 smsPosition"
      :defaultSwitch="waitPassSwitch"
      :defaultHTML="SMSsetting.noShowEnSmsHtml"
      title="等位过号，自动发送该信息"
      :defaultVariable="['merchant_name', 'customer_name', 'wait_num', 'invite_url']"
      @saveBtn="(val) => saveBtn(val, 'waitPass')"
      @switchChange="(val) => switchChange(val, 'waitPass')">
    </SmsTemplate>
    <!--客户取消等位订单，自动发送该信息-->
    <SmsTemplate
      id="customerCancel"
      smsId="customerCancel"
      class="mt-12 smsPosition"
      :defaultSwitch="customerCancelSwitch"
      :defaultHTML="SMSsetting.leftEnSmsHtml"
      title="客户取消等位订单，自动发送该信息"
      :defaultVariable="['merchant_name', 'customer_name', 'wait_num']"
      @saveBtn="(val) => saveBtn(val, 'customerCancel')"
      @switchChange="(val) => switchChange(val, 'customerCancel')">
    </SmsTemplate>

    <!--商家删除等位订单，自动发送该信息-->
    <SmsTemplate
      id="merchantDelete"
      smsId="merchantDelete"
      class="mt-12 smsPosition"
      :defaultSwitch="merchantDeleteSwitch"
      :defaultHTML="SMSsetting.adminCancelEnSmsHtml"
      title="商家删除等位订单，自动发送该信息"
      :defaultVariable="['merchant_name', 'customer_name', 'wait_num']"
      @saveBtn="(val) => saveBtn(val, 'merchantDelete')"
      @switchChange="(val) => switchChange(val, 'merchantDelete')">
    </SmsTemplate>

    <!--已签到，自动发送该信息-->
    <SmsTemplate
      id="signIn"
      smsId="signIn"
      class="mt-12 smsPosition"
      :defaultSwitch="signInSwitch"
      :defaultHTML="SMSsetting.checkinEnSmsHtml"
      title="已签到，自动发送该信息"
      :defaultVariable="['merchant_name', 'customer_name', 'wait_num']"
      @saveBtn="(val) => saveBtn(val, 'signIn')"
      @switchChange="(val) => switchChange(val, 'signIn')">
    </SmsTemplate>

    <!--已入座，自动发送该信息-->
    <SmsTemplate
      id="seat"
      smsId="seat"
      class="mt-12 smsPosition"
      :defaultSwitch="seatSwitch"
      :defaultHTML="SMSsetting.seatEnSmsHtml"
      title="已入座，自动发送该信息"
      :defaultVariable="['merchant_name', 'customer_name', 'wait_num']"
      @saveBtn="(val) => saveBtn(val, 'seat')"
      @switchChange="(val) => switchChange(val, 'seat')">
    </SmsTemplate>
    <!--入座后，发送邀请评分信息-->
    <SmsTemplate
      id="seatTime"
      smsId="seatTime"
      class="mt-12 smsPosition"
      :defaultSwitch="seatTimeSwitch"
      :defaultHTML="SMSsetting.shortEnSmsHtml"
      title="入座后，发送邀请评分信息"
      previewRemark="Plz txt a number from 0~5"
      :defaultVariable="['merchant_name', 'customer_name', 'wait_num']"
      @saveBtn="(val) => saveBtn(val, 'seatTime')"
      @switchChange="(val) => switchChange(val, 'seat')">
      <div slot="switch-left" class="d-flex align-items-center ml-40">
        <span>入座后等待多久发送：</span>
        <AppendInput v-model="feedbackTime" appendVal="分钟" placeholder="分钟"></AppendInput>
      </div>
    </SmsTemplate>
    <!--有回复时，自动发送该信息-->
    <SmsTemplate
      id="reply"
      smsId="reply"
      class="mt-12 smsPosition"
      :showSwitch="false"
      :defaultHTML="SMSsetting.feedbackSecondEnSmsHtml"
      title="有回复时，自动发送该信息"
      :defaultVariable="['feedback_url']"
      @saveBtn="(val) => saveBtn(val, 'reply')"
      @switchChange="(val) => switchChange(val, 'reply')">
    </SmsTemplate>
    <SideNavigation :positionId="positionId" :positionArr="positionArr"></SideNavigation>
  </div>
</template>

<script>
  import {mapState} from 'vuex'
  import {pagePosition} from '@/mixins/pagePosition'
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
    wait_sms_feedback_content,
    wait_sms_feedback_second_content
} from '@/api/modules/wait'

  export default {
    mixins: [pagePosition],
    data() {
      return {
        smsSwitch: true,
        takeNumSwitch: false,
        waitPassSwitch: false,
        customerCancelSwitch: false,
        merchantDeleteSwitch: false,
        signInSwitch: false,
        seatSwitch: false,
        seatTimeSwitch: false,
        //入座后等待多久发送
        feedbackTime: '',
        //服务的获取的页面配置
        SMSsetting: {},
        positionId: '',
        positionArr: [
          {id: 'takeNum', label: '排队取号消息', active: false},
          {id: 'waitPass', label: '等位过号消息',active: false},
          {id: 'customerCancel', label: '客户取消等位',active: false},
          {id: 'merchantDelete', label: '商家删除等位',active: false},
          {id: 'signIn', label: '已签到消息',active: false},
          {id: 'seat', label: '已入座消息',active: false},
          {id: 'seatTime', label: '入座后消息',active: false},
          {id: 'reply', label: '有回复时消息', active: false},
        ]
      }
    },
    computed: {
      ...mapState('user', ['userInfo'])
    },
    created() {
      this.getWaitSMSinvite()
    },
    mounted() {
      let positionDom = document.querySelectorAll('.smsPosition')
      this.setPagePositionFun(positionDom)
    },
    methods: {
      saveBtn(val, type) {
        if(!val.submitText.trim()) {
          return
        }
        let params = {
          merchantId: this.userInfo.merchantId,
          text: val.submitText || '',
          htmlText: val.editorHTML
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
            feedbackTime: this.feedbackTime
          }
          wait_sms_feedback_content(params).then(() => {
            this.$message.success()
          })
        }else if (type === 'reply') {

          wait_sms_feedback_second_content(params).then(() => {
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
        all_wait_sms({
          merchantId: this.userInfo.merchantId
        }).then(res => {
          this.SMSsetting = res.waitlistInviteSmsHtmlVO || {}
          this.takeNumSwitch = res.inviteEnable === 1
          this.waitPassSwitch = res.noShowEnable  === 1
          this.customerCancelSwitch = res.leftEnable  === 1
          this.merchantDeleteSwitch = res.adminCancelEnable  === 1
          this.signInSwitch = res.checkInEnable === 1
          this.seatSwitch = res.seatEnable === 1
          this.seatTimeSwitch = res.feedbackEnable === 1
          this.feedbackTime = String(res.feedbackTime)
        }).catch(err => {

        })
      }
    }
  }

</script>

<style lang="scss" scoped>

</style>
