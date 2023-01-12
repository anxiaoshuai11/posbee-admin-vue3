<template>
  <div>
    <!--排队取号成功后，自动发送该信息-->
    <div class="default-card p-40">
      <div class="d-flex align-items-center mb-20">
        <div class="font-small-4 font-weight-bolder color333 mr-20">排队取号成功后，自动发送该信息</div>
        <b-form-checkbox
          :checked="smsSwitch"
          name="check-button"
          switch
          inline
        >
        </b-form-checkbox>
      </div>
      <SmsEditor></SmsEditor>
      <b-button class="w-95 mt-40" variant="primary" @click="saveGetNumBtn">保存</b-button>
    </div>
    <!--等位过号，自动发送该信息-->
    <div class="default-card p-40 mt-12">
      <div class="d-flex align-items-center mb-20 font-small-4">
        <div class="font-small-4 font-weight-bolder color333 mr-20">等位过号，自动发送该信息</div>
        <b-form-checkbox
          :checked="smsSwitch"
          name="check-button"
          switch
          inline
        >
        </b-form-checkbox>
      </div>
      <SmsEditor></SmsEditor>
      <b-button class="w-95 mt-40" variant="primary" @click="saveGetNumBtn">保存</b-button>
    </div>
    <!--客户取消等位订单，自动发送该信息-->
    <div class="default-card p-40 mt-12">
      <div class="d-flex align-items-center mb-20 font-small-4">
        <div class="font-small-4 font-weight-bolder color333 mr-20">客户取消等位订单，自动发送该信息</div>
        <b-form-checkbox
          :checked="smsSwitch"
          name="check-button"
          switch
          inline
        >
        </b-form-checkbox>
      </div>
      <SmsEditor></SmsEditor>
      <b-button class="w-95 mt-40" variant="primary" @click="saveGetNumBtn">保存</b-button>
    </div>
    <!--商家删除等位订单，自动发送该信息-->
    <div class="default-card p-40 mt-12">
      <div class="d-flex align-items-center mb-20 font-small-4">
        <div class="font-small-4 font-weight-bolder color333 mr-20">商家删除等位订单，自动发送该信息</div>
        <b-form-checkbox
          :checked="smsSwitch"
          name="check-button"
          switch
          inline
        >
        </b-form-checkbox>
      </div>
      <SmsEditor></SmsEditor>
      <b-button class="w-95 mt-40" variant="primary" @click="saveGetNumBtn">保存</b-button>
    </div>
    <!--已签到，自动发送该信息-->
    <div class="default-card p-40 mt-12">
      <div class="d-flex align-items-center mb-20 font-small-4">
        <div class="font-small-4 font-weight-bolder color333 mr-20">已签到，自动发送该信息</div>
        <b-form-checkbox
          :checked="smsSwitch"
          name="check-button"
          switch
          inline
        >
        </b-form-checkbox>
      </div>
      <SmsEditor></SmsEditor>
      <b-button class="w-95 mt-40" variant="primary" @click="saveGetNumBtn">保存</b-button>
    </div>
    <!--已入座，自动发送该信息-->
    <div class="default-card p-40 mt-12">
      <div class="d-flex align-items-center mb-20 font-small-4">
        <div class="font-small-4 font-weight-bolder color333 mr-20">已入座，自动发送该信息</div>
        <b-form-checkbox
          :checked="smsSwitch"
          name="check-button"
          switch
          inline
        >
        </b-form-checkbox>
      </div>
      <SmsEditor></SmsEditor>
      <b-button class="w-95 mt-40" variant="primary" @click="saveGetNumBtn">保存</b-button>
    </div>
  </div>
</template>

<script>
  import SmsEditor from '@/components/SmsEditor/SmsEditor'

  export default {
    components: {
      SmsEditor
    },
    data() {
      return {
        smsSwitch: true,
      }
    },
    methods: {
      //排队取号短信模板
      saveGetNumBtn() {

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
