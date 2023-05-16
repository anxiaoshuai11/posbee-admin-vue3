<template>
  <div class="recommend">
    <Menu></Menu>
    <vue-perfect-scrollbar
      :settings="{maxScrollbarLength: 150}"
      class="w-100 position-relative"
    >
      <b-row class="w-100 d-flex align-items-center justify-content-between py-40 m-0">
        <b-col lg="4" md=6 sm="6" class="pl-40">
          <b-input-group class="input-group-merge">
            <b-input-group-prepend is-text>
              <feather-icon icon="SearchIcon" size="20" style="color: #D9D9D9"/>
            </b-input-group-prepend>
            <b-form-input v-model="keywords" placeholder="搜索菜单" style="height: 38px"/>
          </b-input-group>
        </b-col>
        <b-col lg="4" md="6" sm="12" class="d-flex justify-content-end pr-28">
          <b-button
            v-ripple.400="'rgba(255, 255, 255, 0.15)'"
            variant="danger"
            @click.stop="releaseFun"
          >发布更新
          </b-button>
        </b-col>
      </b-row>
      <div v-if="!curFirstGroup.menuId" class="w-100 emptyWrp">
        <div class="line"></div>
        <div class="w-100 h-100 d-flex justify-content-center align-items-center font-medium-4">请选择菜单分组</div>
      </div>
      <template v-if="curFirstGroup.menuId">
        <!--分组-->
        <Subgroup v-if="!isSearch"></Subgroup>
        <!--分组列表-->
        <template  v-if="!firstGroupEmpty">
          <TableHeader></TableHeader>
          <Table
            :isSearch="isSearch"
            @moveBtn="productMoveFun">
          </Table>
        </template>
        <div v-if="firstGroupEmpty" class="w-100 groupEmpty d-flex flex-column align-items-center justify-content-center">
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
    <SortTableModal
      v-model="sortVisible"
      :columns="sortColumns"
      :tableData="sortTable"
      @confirm="confirmSortFun">
      <div class="mt-40 mb-20" slot="subTitle">
        <span class="font-weight-bolder">2222222</span>
        <span class="ml-8">进行餐品排序</span>
      </div>
    </SortTableModal>
  </div>
</template>

<script>
  import Menu from './components/Menu'
  import SelectedGroupModal from '../components/SelectedGroupModal'
  import EffectiveDate from './components/EffectiveDate'
  import Subgroup from './components/Subgroup'
  import Table from './components/Table'
  import TableHeader from './components/TableHeader'
  import {mapState} from 'vuex'

  export default {
    components: {
      Menu,
      SelectedGroupModal,
      Subgroup,
      Table,
      EffectiveDate,
      TableHeader
    },
    data() {
      this.sortColumns = [
        {key: 'sort', label: ''},
        {key: 'name', label: '餐品名称'}
      ]
      return{
        //一级分组下无数据
        firstGroupEmpty: false,
        isSearch: false,
        //搜索关键字
        keywords: '',
        sortVisible: false,
        sortTable: []
      }
    },
    computed: {
      ...mapState('recommend', ['curFirstGroup', 'tableGroup']),
    },
    watch: {
      curFirstGroup: {
        handler(newVal) {
          if(newVal.menuId){
            this.firstGroupEmpty = false
          }else {
            this.firstGroupEmpty = true
          }
        },
        immediate: true
      }
    },
    methods: {
      //移动餐品
      productMoveFun() {
        this.$refs.SelectedGroupModal.visible = true
      },
      releaseFun() {
        this.$refs.EffectiveDate.visible = true
      },
      confirmSortFun(val) {
        console.log("===拿到排序后的数组", val)
      }
    }
  }

</script>

<style lang="scss" scoped>
  .recommend{
    width: 100%;
    height: calc(100vh - 14rem);
    background-color: #ffffff;
    display: flex;
  }
  .emptyWrp{
    height: calc(100vh - 24rem);
  }
  .groupEmpty{
    height: calc(100vh - 34rem);
  }
</style>
