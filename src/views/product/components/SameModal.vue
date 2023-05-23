<template>
  <Modal
    v-model="visible"
    title="口味加料库"
    size="lg"
    cancelText="跳过"
    confirmText="确认"
    @confirm=""
    @cancel=""
  >
    <b-row class="d-flex justify-content-center">
      <b-col lg="11" md="12" sm="12">
        <div>口味加料库：同名口味加料库则需要您手动选择所要更新的数据。</div>
      </b-col>
    </b-row>
  </Modal>
</template>

<script>

  export default {
    data() {
      return {
        visible: true
      }
    }
  }

</script>

<style>

</style>
