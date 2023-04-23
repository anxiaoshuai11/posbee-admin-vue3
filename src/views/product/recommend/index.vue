<template>
  <div class="recommend">
    <Menu></Menu>
    <vue-perfect-scrollbar
      :settings="{
        maxScrollbarLength: 150
      }"
      class="w-100 position-relative"
    >
      <b-row class="w-100 d-flex align-items-center justify-content-between py-40 m-0">
        <b-col lg="4" md=6 sm="6" class="pl-40">
          <b-input-group class="input-group-merge">
            <b-input-group-prepend is-text>
              <feather-icon icon="SearchIcon" size="20" style="color: #D9D9D9"/>
            </b-input-group-prepend>
            <b-form-input placeholder="搜索菜单" style="height: 38px"/>
          </b-input-group>
        </b-col>
        <b-col lg="4" md="6" sm="12" class="d-flex justify-content-end pr-28">
          <b-button
            v-ripple.400="'rgba(255, 255, 255, 0.15)'"
            variant="danger"
            @click.stop="releaseFun"
          >
            发布更新
          </b-button>
        </b-col>
      </b-row>
      <div v-if="!emptyData" class="w-100 emptyWrp">
        <div class="line"></div>
        <div class="w-100 h-100 d-flex justify-content-center align-items-center font-medium-4">请选择菜单分组</div>
      </div>
      <template v-if="emptyData">
        <!--分组-->
        <Subgroup></Subgroup>
        <!--分组列表-->
        <Table v-if="firstGroupEmpty" @moveBtn="productMoveFun"></Table>
        <div v-if="!firstGroupEmpty" class="w-100 groupEmpty d-flex flex-column align-items-center justify-content-center">
          <b-button
            size="md"
            style="min-width: 160px;"
            variant="outline-primary"
            @click="">
            添加新餐品
          </b-button>
          <b-button
            size="md"
            style="min-width: 160px;"
            class="mt-40"
            variant="outline-primary"
            @click="">
            添加已有餐品
          </b-button>
        </div>
      </template>
    </vue-perfect-scrollbar>
    <SelectedGroupModal ref="SelectedGroupModal"></SelectedGroupModal>
    <EffectiveDate ref="EffectiveDate"></EffectiveDate>
  </div>
</template>

<script>
  import Menu from './components/Menu'
  import SelectedGroupModal from '../components/SelectedGroupModal'
  import EffectiveDate from './components/EffectiveDate'
  import Subgroup from './components/Subgroup'
  import Table from './components/Table'
  import {mapState} from 'vuex'

  export default {
    components: {
      Menu,
      SelectedGroupModal,
      Subgroup,
      Table,
      EffectiveDate
    },
    data() {
      return{

      }
    },
    computed: {
      ...mapState('recommend', ['curFirstGroup']),
      //没有任何数据
      emptyData() {
        return this.curFirstGroup?.id
      },
      //一级分组下无数据
      firstGroupEmpty() {
        return this.curFirstGroup?.list?.length
      }
    },
    methods: {
      //移动餐品
      productMoveFun() {
        this.$refs.SelectedGroupModal.visible = true
      },
      releaseFun() {
        this.$refs.EffectiveDate.visible = true
      }
    }
  }

</script>

<style lang="scss" scoped>
  .recommend{
    width: 100%;
    height: calc(100vh - 10rem);
    background-color: #ffffff;
    display: flex;
  }
  .emptyWrp{
    height: calc(100vh - 20rem);
  }
  .groupEmpty{
    height: calc(100vh - 30rem);
  }
</style>
