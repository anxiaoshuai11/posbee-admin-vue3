<template>
  <!--预约就餐人数限制-->
  <div class="default-card mt-12 p-4">
    <div class="color333 font-weight-bolder">预约就餐人数限制</div>
    <div class="d-flex align-items-center mt-2">
      <span class="color333 mr-1">人数</span>
      <b-form-input
        type="number"
        style="width: 113px"
        placeholder="最小人数"
      />
      <span class="color333 mr-1 ml-1">至</span>
      <b-form-input
        type="number"
        style="width: 113px"
        placeholder="最大人数"
      />
    </div>
    <div class="mt-2 font-small-2 color999">*设置成功后，在线排队取号页面的就餐人数选项就会根据以上配置展示。门店IPad、后台不受限制</div>
    <b-button class="w-95 mt-4"  variant="primary" @click="">保存</b-button>
  </div>
</template>

<script>

  export default {}

</script>

<style>

</style>
