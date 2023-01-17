<template>
  <!--预约时间限制-->
  <div class="default-card mt-12 p-4">
    <div class="color333 font-weight-bolder">预约时间限制</div>
    <div class="d-flex align-items-center mt-2">
      <span class="color333 mr-1">允许提前预约的天数</span>
      <AppendInput appendVal="天" placeholder="天数"></AppendInput>
    </div>
    <b-button class="w-95 mt-4"  variant="primary" @click="">保存</b-button>
  </div>
</template>

<script>
  import AppendInput from '@/components/AppendInput/AppendInput'
  export default {
    components: {
      AppendInput
    }
  }

</script>

<style>

</style>
