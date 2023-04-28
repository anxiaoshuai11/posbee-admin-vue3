<template>
  <PSidebar :visible.sync="visible" title="新建菜单" route="菜单/一级菜单分组/二级菜单分组">
    <div class="wrapper mt-40 d-flex">
      <SubNav
        :menus="menus"
        :thresholdValue="150"
        :scrollContainerId="scrollContainerId"
        :positionId="positionId">
      </SubNav>
      <div class="contentWrp" :id="scrollContainerId">
        <validation-observer
          ref="nameRules"
          tag="form"
        >
          <!--基础信息-->
          <BaseSetting :class="posClass"></BaseSetting>
          <!--菜单分组-->
          <Group :class="posClass"></Group>
          <!--价格&税-->
          <Tax :class="posClass"></Tax>
          <!--点餐渠道-->
          <Channel :class="posClass"></Channel>
          <!--高级配置-->
          <AdvancedSetting></AdvancedSetting>
        </validation-observer>
      </div>
    </div>
  </PSidebar>
</template>

<script>
  import {navOptions} from './nav'
  import BaseSetting from './BaseSetting'
  import Tax from './Tax'
  import Channel from './Channel'
  import Group from './Group'
  import AdvancedSetting from './AdvancedSetting'
  import {pagePosition} from '@/mixins/pagePosition'

  export default {
    components: {
      BaseSetting,
      Tax,
      Group,
      Channel,
      AdvancedSetting
    },
    mixins: [pagePosition],
    data() {
      return {
        visible: false,
        menus: [...navOptions],
        scrollContainerId: 'menuPopupContainer',
        posClass: 'menuPopupPos',
        positionId: '',
        sortNum: '',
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
      overflow-x: hidden;
      overflow-y: scroll;
      -ms-overflow-style: none;
      scrollbar-width: none;
      &::-webkit-scrollbar {
        display: none;
      }
    }
  }
</style>
