<template>
  <div class="default-card">
    <div class="w-100 px-40 pt-40 d-flex justify-content-between" style="margin-bottom: 60px;">
      <SubTitle title="菜单管理（列表）"></SubTitle>
      <div >
        <b-button
          size="md"
          variant="primary"
        >导入导出</b-button>
        <b-button
          v-ripple.400="'rgba(255, 255, 255, 0.15)'"
          variant="danger"
          class="ml-20"
          @click.stop="releaseFun"
        >
          发布更新
        </b-button>
      </div>
    </div>
  </div>
</template>

<script>

  export default {}

</script>

<style lang="scss" scoped>

</style>
