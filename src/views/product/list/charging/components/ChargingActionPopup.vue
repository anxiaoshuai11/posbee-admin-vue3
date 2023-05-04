<template>
  <PSidebar :visible.sync="visible" title="新建口味加料库" route="菜单/一级菜单分组/二级菜单分组">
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
          <BaseSetting :class="posClass" id="chargingBase"></BaseSetting>
          <!--口味加料库选项-->
          <FeedOptions :class="posClass" id="chargingOp"></FeedOptions>
          <!--选项设置-->
          <OptionSetting :class="posClass" id="chargingSet"></OptionSetting>
          <!--关联餐品-->
          <AssociatedMeal :class="posClass" id="chargingAssociated"></AssociatedMeal>
          <!--点餐渠道-->
          <Channel :class="posClass" id="chargingChannel"></Channel>
          <!--打印相关-->
          <Print :class="posClass" id="chargingPrint"></Print>
        </validation-observer>
      </div>
    </div>
  </PSidebar>
</template>

<script>
  import {navOptions} from './nav'
  import BaseSetting from './BaseSetting'
  import Channel from './Channel'
  import AdvancedSetting from './AdvancedSetting'
  import {pagePosition} from '@/mixins/pagePosition'
  import FeedOptions from './FeedOptions'
  import OptionSetting from './OptionSetting'
  import AssociatedMeal from './AssociatedMeal'
  import Print from './Print'

  export default {
    components: {
      BaseSetting,
      Channel,
      AdvancedSetting,
      FeedOptions,
      OptionSetting,
      AssociatedMeal,
      Print
    },
    mixins: [pagePosition],
    data() {
      return {
        visible: false,
        menus: [...navOptions],
        scrollContainerId: 'chargingAddWrp',
        posClass: 'chargingAddPos',
        positionId: '',
        rootMargin: '1px 0% -45% 0%'
      }
    },
    methods: {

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
