<template>
  <div>
    <div class="default-card p-4">
      <div class="d-flex align-items-center mb-2 font-small-4">
        <div class="font-small-4 font-weight-bolder color333 mr-2">排队取号成功后，自动发送该信息</div>
        <b-form-checkbox
          :checked="smsSwitch"
          name="check-button"
          switch
          inline
        >
        </b-form-checkbox>
      </div>
      <SmsEditor></SmsEditor>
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
    }
  }

</script>

<style lang="scss" scoped>
.tag{
  display: inline-block;
  width: 100px;
  height: 30px;
  background-color: #bfa;
}
</style>
