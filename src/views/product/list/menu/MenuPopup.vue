<template>
  <PSidebar :visible.sync="visible">
    <div class="contentWrp">
      <SubNav :menus="menus" :scrollContainerId="scrollContainerId" :positionId="positionId"></SubNav>
    </div>
  </PSidebar>
</template>

<script>
  import {navOptions} from './options'
  export default {
    data() {
      return {
        visible: true,
        menus: [...navOptions],
        scrollContainerId: '',
        positionId: ''
      }
    },
    watch: {
      visible(newVal) {
        console.log("====newVal", newVal)
      }
    }
  }

</script>

<style lang="scss" scoped>
  .contentWrp{
    width: 100%;
  }
</style>
