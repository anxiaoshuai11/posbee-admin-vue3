<template>
  <div class="recommend">
    <Menu @change="curMenuChange"></Menu>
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
      <div v-if="!firstId" class="w-100 emptyWrp">
        <div class="line"></div>
        <div class="w-100 h-100 d-flex justify-content-center align-items-center font-medium-4">请选择菜单分组</div>
      </div>
      <template v-if="firstId">
        <!--分组-->
        <Subgroup :firstId="firstId"></Subgroup>
        <!--分组列表-->
        <Table @moveBtn="productMoveFun"></Table>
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
        //一级分组的id
        firstId: '222'
      }
    },
    methods: {
      //移动餐品
      productMoveFun() {
        this.$refs.SelectedGroupModal.visible = true
      },
      curMenuChange(val) {
        this.firstId = val.id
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
</style>
