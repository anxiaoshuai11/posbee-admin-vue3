<template>
  <PSidebar :visible.sync="actionPopup.visible" title="新建餐品" route="菜单/一级菜单分组/二级菜单分组">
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
            ref="mealForm"
            tag="form"
          >
            <!--基础信息-->
            <BaseSetting :class="posClass" ref="BaseSetting"></BaseSetting>
            <!--价格&税-->
            <PriceTax :class="posClass" ref="PriceTax"></PriceTax>
            <!--口味加了库-->
            <Charging :class="posClass" ref="Charging"></Charging>
            <!--点餐渠道-->
            <Channel :class="posClass" ref="Channel" id="mealChannel"></Channel>
            <!--高级配置-->
            <AdvancedSetting ref="AdvancedSetting"></AdvancedSetting>
            <div class="default-card px-40 pb-40" :class="posClass">
              <div class=" d-flex align-items-center ">
                <div class="mr-20">排序</div>
                <b-form-input style="width: 160px" type="number" v-model="showSort"></b-form-input>
              </div>
              <div class="color999 mt-16 pl-40">打印出来的票据上，餐品展示排序</div>
            </div>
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
  import PriceTax from './PriceTax'
  import Charging from './Charging'
  import Channel from '../../../components/Channel'
  import AdvancedSetting from './AdvancedSetting'
  import {pagePosition} from '@/mixins/pagePosition'
  import {meal_create} from '@/api/modules/product'
  import {mapState} from 'vuex'

  export default {
    components: {
      BaseSetting,
      PriceTax,
      Charging,
      Channel,
      AdvancedSetting
    },
    mixins: [pagePosition],
    data() {
      this.menusNav = [...navOptions]
      return {
        // visible: false,
        scrollContainerId: 'mealAddContainer',
        posClass: 'mealAddPos',
        positionId: '',
        showSort: '',
        showLoading: false
      }
    },
    computed: {
      ...mapState('user', ['merchantDetail']),
      ...mapState('mealList', ['actionPopup'])
    },
    watch: {
      'actionPopup.visible'(newVal) {
        if(newVal) {
          let arr = ['BaseSetting', 'PriceTax', 'Charging', 'Channel', 'AdvancedSetting']
          this.$refs.mealForm.reset()
          arr.map(item => {
            this.$refs[item].resetData()
          })
        }else {
          this.$refs.subNav.toPageTopFun()
        }
      }
    },
    methods: {
      submitFun() {
        this.$refs.mealForm.validate().then(success => {
          if(!success){
            return
          }
          this.showLoading = true
          let baseForm = this.$refs.BaseSetting.baseForm
          let pariceTaxForm = this.$refs.PriceTax.pariceTaxForm
          let materilalAddList = this.$refs.Charging.sortList
          let channelIds = this.$refs.Channel.channelIds
          let setForm = this.$refs.AdvancedSetting.setForm

          let params = {
            assMealDTO: {
              channelIds,
              materilalAddList,
              // mealSpecificationList,
              // menuId
              //menuPId,
              ...pariceTaxForm.assMealDTO
            },
            merchantId: this.merchantDetail.merchantId,
            ...baseForm,
            ...setForm,
            ...pariceTaxForm.form,
            salesClassId: setForm.salesClassExtendEnable === 1 ? '' : setForm.salesClassId,
            printerNums: setForm.printerExtendEnable === 1 ? '' : JSON.stringify(setForm.printerNums),
            showSort: this.showSort,
          }

          this.mealCreatFun(params)
        })
      },
      mealCreatFun(params) {
        meal_create(params).then(res => {
          this.showLoading = false
          this.$message.success()
          this.$store.commit('mealList/SET_ACTION_POPUP', {
            visible: false
          })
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
