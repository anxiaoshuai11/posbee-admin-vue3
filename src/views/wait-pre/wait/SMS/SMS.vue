<template>
  <div>
    <!--排队取号成功后，自动发送该信息-->
    <SmsTemplate
      id="takeNum"
      :defaultSwitch="true"
      title="排队取号成功后，自动发送该信息"
      @saveBtn="takeNumSaveBtn"
      @switchChange="">
    </SmsTemplate>
    <!--等位过号，自动发送该信息-->
    <SmsTemplate
      id="waitPass"
      :defaultSwitch="false"
      title="等位过号，自动发送该信息"
      @saveBtn="waitPassSaveBtn"
      @switchChange="">
    </SmsTemplate>
    <!--客户取消等位订单，自动发送该信息-->
    <SmsTemplate
      id="customerCancel"
      :defaultSwitch="false"
      title="客户取消等位订单，自动发送该信息"
      @saveBtn="customerCancelSaveBtn"
      @switchChange="">
    </SmsTemplate>

    <!--商家删除等位订单，自动发送该信息-->
    <SmsTemplate
      id="merchantDelete"
      :defaultSwitch="false"
      title="商家删除等位订单，自动发送该信息"
      @saveBtn="merchantDeleteSaveBtn"
      @switchChange="">
    </SmsTemplate>

    <!--已签到，自动发送该信息-->
    <SmsTemplate
      id="signIn"
      :defaultSwitch="false"
      title="已签到，自动发送该信息"
      @saveBtn="signInSaveBtn"
      @switchChange="">
    </SmsTemplate>

    <!--已入座，自动发送该信息-->
    <SmsTemplate
      id="seat"
      :defaultSwitch="false"
      title="已入座，自动发送该信息"
      @saveBtn="seatSaveBtn"
      @switchChange="">
    </SmsTemplate>
    <!--已入座，自动发送该信息-->
    <SmsTemplate
      id="seatTime"
      :defaultSwitch="false"
      title="入座一段时间后，自动发送该信息"
      @saveBtn="seatTimeSaveBtn"
      @switchChange="">
    </SmsTemplate>
  </div>
</template>

<script>
  import SmsTemplate from '@/components/SmsTemplate/SmsTemplate'

  export default {
    components: {
      SmsTemplate
    },
    data() {
      return {
        smsSwitch: true,
      }
    },
    methods: {
      //排队取号短信模板
      takeNumSaveBtn(val) {
        console.log("-----va", val)
      },
      waitPassSaveBtn(val) {

      },
      customerCancelSaveBtn(val) {

      },
      merchantDeleteSaveBtn(val) {

      },
      signInSaveBtn(val) {

      },
      seatSaveBtn(val) {

      },
      seatTimeSaveBtn(val) {

      }
    }
  }

</script>

<style lang="scss" scoped>
  .tag {
    display: inline-block;
    width: 100px;
    height: 30px;
    background-color: #bfa;
  }
</style>
