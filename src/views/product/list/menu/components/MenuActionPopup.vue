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
          <PriceTax :class="posClass"></PriceTax>
          <!--口味加了库-->
          <Charging :class="posClass"></Charging>
          <!--点餐渠道-->
          <Channel :class="posClass"></Channel>
          <!--高级配置-->
          <AdvancedSetting></AdvancedSetting>
          <div class="default-card px-40 pb-40" :class="posClass">
            <div class=" d-flex align-items-center ">
              <div class="mr-20">排序</div>
              <b-form-input style="width: 160px" v-model="sortNum"></b-form-input>
            </div>
            <div class="color999 mt-16 pl-40">打印出来的票据上，餐品展示排序</div>
          </div>
        </validation-observer>
      </div>
    </div>
  </PSidebar>
</template>

<script>
  import {navOptions} from './nav'
  import BaseSetting from './BaseSetting'
  import PriceTax from './PriceTax'
  import Charging from './Charging'
  import Channel from './Channel'
  import Group from './Group'
  import AdvancedSetting from './AdvancedSetting'
  import {pagePosition} from '@/mixins/pagePosition'

  export default {
    components: {
      BaseSetting,
      PriceTax,
      Charging,
      Group,
      Channel,
      AdvancedSetting
    },
    mixins: [pagePosition],
    data() {
      return {
        visible: true,
        menus: [...navOptions],
        scrollContainerId: 'menuAddContainer',
        posClass: 'menuAddPos',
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
