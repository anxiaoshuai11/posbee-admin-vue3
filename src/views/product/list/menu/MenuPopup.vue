<template>
  <PSidebar :visible.sync="visible" title="新建菜单" route="菜单/一级菜单分组/二级菜单分组">
    <div class="wrapper mt-40 d-flex">
      <SubNav :menus="menus" :scrollContainerId="scrollContainerId" :positionId="positionId"></SubNav>
      <div class="contentWrp">
        <div class="default-card p-40">
          <div class="color333 font-weight-bolder font-medium-4">基础信息</div>
        </div>
      </div>
    </div>
  </PSidebar>
</template>

<script>
  import {navOptions} from './nav'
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
  .wrapper{
    width: 100%;
    padding: 0 120px;
    box-sizing: border-box;
    .contentWrp{
      width: 100%;
      margin-left: 60px;
    }
  }
</style>
