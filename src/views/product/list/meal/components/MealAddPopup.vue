<template>
  <PSidebar :visible.sync="visible" title="新建餐品" route="菜单/一级菜单分组/二级菜单分组">
    <div class="wrapper mt-40 d-flex">
      <SubNav :menus="menus" :scrollContainerId="scrollContainerId" :positionId="positionId"></SubNav>
      <vue-perfect-scrollbar
        :id="scrollContainerId"
        :settings="{
           maxScrollbarLength: 150
        }"
        class="contentWrp"
      >
        <validation-observer
          ref="nameRules"
          tag="form"
        >
          <!--基础信息-->
          <BaseSetting></BaseSetting>
          <!--价格&税-->
          <PriceTax></PriceTax>
          <!--口味加了库-->
          <Charging></Charging>
          <!--点餐渠道-->
          <Channel></Channel>
          <!--高级配置-->
          <AdvancedSetting></AdvancedSetting>
        </validation-observer>
      </vue-perfect-scrollbar>
    </div>
  </PSidebar>
</template>

<script>
  import {navOptions} from './nav'
  import BaseSetting from './BaseSetting'
  import PriceTax from './PriceTax'
  import Charging from './Charging'
  import Channel from './Channel'
  import AdvancedSetting from './AdvancedSetting'

  export default {
    components: {
      BaseSetting,
      PriceTax,
      Charging,
      Channel,
      AdvancedSetting
    },
    data() {
      return {
        visible: true,
        menus: [...navOptions],
        scrollContainerId: 'menuAddContainer',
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
      height: calc(100vh - 140px);
      margin-left: 60px;
    }
  }
</style>
