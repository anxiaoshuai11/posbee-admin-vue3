<template>
  <PSidebar :visible.sync="visible" :title="popupTitle" route="菜单/一级菜单分组/二级菜单分组">
    <div class="groupBg" v-show="popupStep === 1">
     <div style="width: fit-content" class="mx-auto">
       <div class="font-medium-4 mb-20">基础信息</div>
       <div class="d-flex">
         <v-select
           class="w-200"
           v-model="firstGroup"
           :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
           label="text"
           :options="firstOptions"
           placeholder="一级分组"
         />
         <v-select
           class="w-200 ml-40"
           v-model="secondGroup"
           :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
           label="text"
           :options="secondOptions"
           placeholder="二级分组"
         />
         <v-select
           class="w-200 ml-40"
           v-model="threeGroup"
           :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
           label="text"
           :options="threeOptions"
           placeholder="三级分组"
         />
       </div>
       <div class="w-100 d-flex justify-content-center">
         <b-button class="px-40 mt-40"  variant="primary" @click="nextBtn">下一步</b-button>
       </div>
     </div>
    </div>
    <div class="wrapper mt-40 d-flex" v-show="popupStep === 2">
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
          <BaseSetting :class="posClass" id="groupBase"></BaseSetting>
          <!--餐品-->
          <Meal :class="posClass" id="groupMeal"></Meal>
          <!--子分组-->
          <SubGrouping :class="posClass" id="groupSubGroup"></SubGrouping>
          <!--税-->
          <Tax :class="posClass" id="groupTax"></Tax>
          <!--点餐渠道-->
          <Channel :class="posClass" id="groupChannel"></Channel>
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
  import AdvancedSetting from './AdvancedSetting'
  import {pagePosition} from '@/mixins/pagePosition'
  import Meal from './Meal'
  import SubGrouping from './SubGrouping'

  export default {
    components: {
      BaseSetting,
      Tax,
      Channel,
      AdvancedSetting,
      Meal,
      SubGrouping
    },
    mixins: [pagePosition],
    data() {
      return {
        visible: false,
        //弹窗的步骤
        popupStep: 1,
        menus: [...navOptions],
        scrollContainerId: 'groupAddWrp',
        posClass: 'groupAddPos',
        positionId: '',
        sortNum: '',
        firstOptions: [],
        secondOptions: [],
        threeOptions: [],
        firstGroup: '',
        secondGroup: '',
        threeGroup: ''
      }
    },
    computed: {
      popupTitle() {
        return this.popupStep === 1 ? '选择菜单分组' : '新建分组'
      }
    },
    watch: {
      visible(newVal) {
        console.log("====newVal", newVal)
      }
    },
    methods: {
      nextBtn() {
        this.popupStep = 2
      }
    }
  }

</script>

<style lang="scss" scoped>
  .groupBg{
    width: 100%;
    height: 100%;
    padding-top: 20vh;
    background-color: #ffffff;
    box-sizing: border-box;
  }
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
