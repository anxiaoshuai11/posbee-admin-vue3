<template>
  <PSidebar
    :visible.sync="visible"
    title="价格修改"
    :cancelFun="cancelFun"
  >

  </PSidebar>
</template>

<script>

  export default {
    data() {
      return {
        visible: true
      }
    },
    methods: {
      cancelFun() {
        this.visible = false
      }
    }
  }

</script>

<style lang="scss" scoped>

</style>
