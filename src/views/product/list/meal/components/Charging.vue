<template>
  <div class="default-card p-40 mt-12">
    <div class="color333 font-weight-bolder font-medium-4 mb-40">口味加料库</div>
    <b-button class="px-40"  variant="outline-primary" @click="$refs.AddChargingModal.visible = true">添加口味加料库</b-button>
    <AddChargingModal ref="AddChargingModal"></AddChargingModal>
  </div>
</template>

<script>
  import AddChargingModal from "./AddChargingModal"
  export default {
    components: {
      AddChargingModal
    },
    data() {
      return {

      }
    }
  }

</script>

<style>

</style>
