<template>
  <PSidebar :visible.sync="actionPopup.visible" :title="popupTitle" :router="routerText()">
    <div class="groupWrp w-100 h-100" v-show="popupStep === 1">
     <div class="content mx-auto">
       <div class="font-medium-4 mb-20">基础信息</div>
       <div class="d-flex">
         <v-select
           class="w-200"
           v-model="pathForm.menu"
           :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
           label="name"
           :options="menuOptions"
           :clearable="false"
           placeholder="菜单"
           @input="menuChangeFun"
         />
         <v-select
           class="w-200 ml-40"
           v-model="pathForm.firstGroup"
           :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
           label="name"
           :options="firstOptions"
           placeholder="一级分组"
           @input="firstGroupChangeFun"
         />
         <v-select
           class="w-200 ml-40"
           v-model="pathForm.secondGroup"
           :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
           label="name"
           :options="secondOptions"
           placeholder="二级分组"
         />
       </div>
       <div class="w-100 d-flex justify-content-center">
         <b-button
           class="px-40 mt-40"
           variant="primary"
           @click="nextBtn"
           :disabled="!pathForm.menu"
         >下一步
         </b-button>
       </div>
     </div>
    </div>
    <div class="mt-40" v-show="popupStep === 2">
      <div class="wrapper d-flex">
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
              ref="groupForm"
              tag="form"
            >
              <!--基础信息-->
              <BaseSetting :class="posClass" id="groupBase" ref="BaseSetting"></BaseSetting>
              <!--餐品-->
              <Meal :class="posClass" id="groupMeal" ref="Meal"></Meal>
              <!--子分组-->
              <SubGrouping :class="posClass" id="groupSubGroup" ref="SubGrouping"></SubGrouping>
              <!--税-->
              <Tax :class="posClass" id="groupTax" ref="Tax"></Tax>
              <!--点餐渠道-->
              <Channel :class="posClass" id="groupChannel" ref="Channel"></Channel>
              <!--高级配置-->
              <AdvancedSetting ref="AdvancedSetting"></AdvancedSetting>
            </validation-observer>
          </div>
          <div class="footerWrp">
            <div class="btnWrp w-100  px-40 pt-20 d-flex justify-content-end align-items-start">
              <SubmitButton :loading="showLoading" text="保存"  @click="submitFun" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </PSidebar>
</template>

<script>
  import {navOptions} from './nav'
  import BaseSetting from './BaseSetting'
  import Tax from './Tax'
  import Channel from '../../../components/Channel'
  import AdvancedSetting from './AdvancedSetting'
  import {pagePosition} from '@/mixins/pagePosition'
  import Meal from './Meal'
  import SubGrouping from './SubGrouping'
  import {mapState} from 'vuex'
  import {
    menu_parents,
    menu_list_next
  } from '@/api/modules/product'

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
      this.menusNav = [...navOptions]
      return {
        //弹窗的步骤
        popupStep: 1,
        scrollContainerId: 'groupAddWrp',
        posClass: 'groupAddPos',
        positionId: '',
        sortNum: '',
        menuOptions: [],
        firstOptions: [],
        secondOptions: [],
        pathForm: {
          menu: null,
          firstGroup: null,
          secondGroup: null
        },
        showLoading: false
      }
    },
    computed: {
      ...mapState('user', ['merchantDetail']),
      ...mapState('groupList', ['actionPopup']),
      popupTitle() {
        return this.popupStep === 1 ? '选择菜单分组' : '新建分组'
      }
    },
    watch: {
      'actionPopup.visible'(newVal) {
        if(!newVal){
          this.$refs.subNav.toPageTopFun()
          Object.assign(this.$data, this.$options.data())
          return
        }
        //获取所有的菜单
        menu_parents({
          merchantId: this.merchantDetail.merchantId,
          menuName: ''
        }).then(res => {
          this.menuOptions = res
        })
      }
    },
    methods: {
      routerText() {
        if(this.popupStep === 1){
          return
        }
        const {pathForm} = this
        if(pathForm.secondGroup) {
          return pathForm.secondGroup.paths.join('/')
        }
        if(pathForm.firstGroup){
          return pathForm.firstGroup.paths.join('/')
        }
        return pathForm.menu?.name || ''
      },
      nextBtn() {
        this.popupStep = 2
      },
      menuChangeFun(val) {
        this.pathForm.firstGroup = null
        this.pathForm.secondGroup = null
        if(val.id){
          menu_list_next(val.id).then(res => {
            this.firstOptions = res || []
          })
        }
      },
      firstGroupChangeFun(val) {
        this.pathForm.secondGroup = null
        if(val.menuId){
          menu_list_next(val.menuId).then(res => {
            this.secondOptions = res || []
          })
        }
      },
      submitFun() {
        this.$refs.groupForm.validate().then(success => {
          if (!success) {
            return
          }
          let baseForm = this.$refs.BaseSetting.baseForm
          // let baseForm = this.$refs.Meal.baseForm
          console.log("====baseForm", baseForm)
          // let childMenuList = this.$refs.Group.childMenuList
          // let taxIds = this.$refs.Tax.taxIds
          // let channelIds = this.$refs.Channel.channelIds
          // let setForm = this.$refs.AdvancedSetting.setForm

          // this.showLoading = true
          // let params ={
          //   assMealMenu: {
          //     //勾选的渠道ids
          //     channelIds,
          //     //添加的菜单分组
          //     childMenuList,
          //     //税ids
          //     taxIds,
          //     mealOfMenuList: [],
          //     removeMealAssIds: []
          //   },
          //   ...baseForm,
          //   //继承隐藏口味加料库选项的价格
          //   materialPriceHideExtendEnable: 0,
          //   merchantId: this.merchantDetail.merchantId,
          //   ...setForm,
          // }
          // if(this.actionPopup.menuId){
          //   // this.updateMenuFun(params)
          // }else {
          //   // this.creatMenuFun(params)
          // }
        })
      }
    }
  }

</script>

<style lang="scss" scoped>
  .groupWrp{
    background-color: #ffffff;
    padding-top: 20vh;
    box-sizing: border-box;
    display: flex;
    justify-content: center;
    .content{
      width: fit-content;
    }
  }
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
