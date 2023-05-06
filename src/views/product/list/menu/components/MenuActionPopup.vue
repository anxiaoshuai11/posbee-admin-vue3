<template>
  <PSidebar :visible.sync="visible" title="新建菜单" route="菜单/一级菜单分组/二级菜单分组">
    <div class="wrapper mt-40 d-flex">
      <SubNav
        :menus="menus"
        :thresholdValue="150"
        :scrollContainerId="scrollContainerId"
        :positionId="positionId">
      </SubNav>
      <div class="w-100 position-relative">
        <div class="contentWrp" :id="scrollContainerId">
          <validation-observer
            class="formWrp"
            ref="formWrp"
            tag="form"
          >
            <!--基础信息-->
            <BaseSetting :class="posClass" ref="BaseSetting"></BaseSetting>
            <!--菜单分组-->
            <Group :class="posClass" ref="Group"></Group>
            <!--价格&税-->
            <Tax :class="posClass" ref="Tax"></Tax>
            <!--点餐渠道-->
            <Channel :class="posClass" ref="Channel"></Channel>
            <!--高级配置-->
            <AdvancedSetting ref="AdvancedSetting"></AdvancedSetting>
          </validation-observer>
        </div>
        <div class="footerWrp ">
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
  import Tax from './Tax'
  import Channel from './Channel'
  import Group from './Group'
  import AdvancedSetting from './AdvancedSetting'
  import {pagePosition} from '@/mixins/pagePosition'
  import {menu_creat} from '@/api/modules/product'
  import {mapState} from 'vuex'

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
        showLoading: false
      }
    },
    computed: {
      ...mapState('user', ['merchantDetail'])
    },
    methods: {
      submitFun() {
        this.$refs.formWrp.validate().then((success) => {

          let baseSetForm = this.$refs.BaseSetting.form
          let childMenuList = this.$refs.Group.childMenuList
          let taxIds = this.$refs.Tax.taxIds
          let channelIds = this.$refs.Channel.channelIds
          let setForm = this.$refs.AdvancedSetting.setForm

          if (!success) {
            return
          }
          this.showLoading = true
          let assMealMenu  = {
            //勾选的渠道ids
            channelIds,
            //添加的菜单分组
            childMenuList,
            //税ids
            taxIds,
            mealOfMenuList: [],
            removeMealAssIds: []
          }
          menu_creat({
            assMealMenu,
            ...baseSetForm,
            //继承隐藏口味加料库选项的价格
            materialPriceHideExtendEnable: 0,
            merchantId: this.merchantDetail.merchantId,
            ...setForm,
            //父级id，新建的时候是0
            pid: 0,
            //级别，默认0
            level: 0,
          }).then(res => {
            //刷新菜单列表
            this.$bus.$emit('menuTableList')
            this.$message.success()
            this.visible = false
            this.showLoading = false
          }).catch(err =>  this.showLoading = false)
        })
      },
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
