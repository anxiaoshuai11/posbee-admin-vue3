<template>
  <PSidebar :visible.sync="actionPopup.visible" title="新建口味加料库" route="菜单/一级菜单分组/二级菜单分组">
    <div class="wrapper mt-40 d-flex">
      <SubNav
        ref="subNav"
        :menus="menusNav"
        :thresholdValue="150"
        :scrollContainerId="scrollContainerId"
        :positionId="positionId">
      </SubNav>
      <div class="w-100 position-relative">
        <div class="contentWrp" :id="scrollContainerId">
          <validation-observer
            class="formWrp"
            ref="chargingForm"
            tag="form"
          >
            <!--基础信息-->
            <BaseSetting :class="posClass" id="chargingBase" ref="BaseSetting"></BaseSetting>
            <!--口味加料库选项-->
            <FeedOptions :class="posClass" id="chargingOp" ref="FeedOptions"></FeedOptions>
            <!--选项设置-->
            <OptionSetting :class="posClass" id="chargingSet" ref="OptionSetting"></OptionSetting>
            <!--关联餐品-->
            <AssociatedMeal :class="posClass" id="chargingAssociated" ref="AssociatedMeal"></AssociatedMeal>
            <!--点餐渠道-->
            <Channel :class="posClass" id="chargingChannel" ref="Channel"></Channel>
            <!--打印相关-->
            <Print :class="posClass" id="chargingPrint" ref="Print"></Print>
          </validation-observer>
        </div>
        <div class="footerWrp">
          <div class="btnWrp w-100  px-40 pt-20 d-flex justify-content-end align-items-start">
            <SubmitButton :loading="showLoading" text="保存"  @click="submitFun" />
          </div>
        </div>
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
  import {mapState} from 'vuex'
  import {material_create} from '@/api/modules/product'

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
      this.menusNav = [...navOptions]
      return {
        visible: false,
        scrollContainerId: 'chargingAddWrp',
        posClass: 'chargingAddPos',
        positionId: '',
        rootMargin: '1px 0% -45% 0%',
        showLoading: false
      }
    },
    computed: {
      ...mapState('user', ['merchantDetail']),
      ...mapState('chargingList', ['actionPopup']),
    },
    methods: {
      submitFun() {
        this.$refs.chargingForm.validate().then(success => {
          if(!success){
            return
          }
          this.showLoading = true
          let baseForm = this.$refs.BaseSetting.baseForm
          let optionList = this.$refs.FeedOptions.optionList
          let optionForm = this.$refs.OptionSetting.optionForm
          let mealList = this.$refs.AssociatedMeal.sortList
          let channelIds = this.$refs.Channel.channelIds

          let assMaterialDTO = {
            //勾选的渠道ids
            channelIds,
            //关联的餐品添加修改列表
            mealList,
            //选项列表
            optionList
          }
          let params = {
            assMaterialDTO,
            ...baseForm,
            ...optionForm,
            merchantId: this.merchantDetail.merchantId,
            //打印机编号集,数组[1,2,3]
            // printerNums: JSON.stringify([])
          }
          this.createChargingFun(params)
        })
      },
      createChargingFun(params) {
        material_create(params).then(res => {
          this.showLoading = false
          this.$store.commit('chargingList/SET_ACTION_POPUP', {
            visible: false
          })
          this.$message.success()
        }).catch(err => {
          this.showLoading = false
        })
      }
    }
  }

</script>

<style lang="scss" scoped>
  .wrapper{
    width: 100%;
    height: 100vh;
    padding: 0 120px;
    box-sizing: border-box;
    .contentWrp{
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
    .formWrp{
      width: 100%;
      padding-bottom: 98px;
    }
    .footerWrp{
      width: 100%;
      height: 98px;
      position: absolute;
      bottom: 142px;
      left: 0;
      box-sizing: border-box;
      z-index: 20;
      padding-left: 60px;
      filter: drop-shadow(0px -1px 20px rgba(0, 0, 0, 0.05));
      .btnWrp{
        height: inherit;
        background-color: #ffffff;
      }
    }
  }
</style>
