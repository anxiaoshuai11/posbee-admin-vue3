<template>
  <div>
    <!--预约成功后，自动发送该信息-->
    <SmsTemplate
      id="addAuto"
      class="mt-20"
      :defaultSwitch="false"
      title="预约成功后，自动发送该信息"
      @saveBtn=""
      @switchChange="">
    </SmsTemplate>
    <!--修改预约内容，自动发送该信息-->
    <SmsTemplate
      id="editAuto"
      class="mt-20"
      :defaultSwitch="false"
      title="修改预约内容，自动发送该信息"
      @saveBtn=""
      @switchChange="">
    </SmsTemplate>
    <!--商家取消预约订单，自动发送该信息-->
    <SmsTemplate
      id="merchantCancelAuto"
      class="mt-20"
      :defaultSwitch="false"
      title="商家取消预约订单，自动发送该信息"
      @saveBtn=""
      @switchChange="">
    </SmsTemplate>
    <!--客户取消预约订单，自动发送该信息-->
    <SmsTemplate
      id="customerCancelAuto"
      class="mt-20"
      :defaultSwitch="false"
      title="客户取消预约订单，自动发送该信息"
      @saveBtn=""
      @switchChange="">
    </SmsTemplate>
    <!--商家删除预约订单，自动发送该信息-->
    <SmsTemplate
      id="merchantDeleteAuto"
      class="mt-20"
      :defaultSwitch="false"
      title="商家删除预约订单，自动发送该信息"
      @saveBtn=""
      @switchChange="">
    </SmsTemplate>
    <!--已入座，自动发送该信息-->
    <SmsTemplate
      id="seatAuto"
      class="mt-20"
      :defaultSwitch="false"
      title="已入座，自动发送该信息"
      @saveBtn=""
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

</style>
