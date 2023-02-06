<template>
  <div>
    <b-table
      class="position-relative"
      :items="tableData"
      responsive="lg"
      :fields="tableColumns"
      show-empty
      primary-key="id"
      empty-text="No matching records found"
    >
      <template #cell(userInfo)="{item}">
        <div class="ws-noWrp">
          <div class="color333">李磊</div>
          <div class="color999">1363121212</div>
        </div>
      </template>
      <template #cell(tableInfo)="{item}">
        <div class="ws-noWrp">
          <div class="color333">A3(5)</div>
          <div class="color333">5号桌</div>
        </div>
      </template>
      <template #cell(arrivalTime)="{item}">
        <div class="ws-noWrp">
          <div class="color333">07:58:11 PM</div>
          <div class="color999">2022-12-31</div>
        </div>
      </template>
      <template #cell(waitTime)="{item}">
        <div class="color333">01 时45 分33 秒</div>
        <div style="color: #999999">10-20分钟</div>
      </template>
      <template #cell(orderStatus)="{item}">
       <div class="ws-noWrp">
         <div class="color333">已入座</div>
         <div class="color999">部分到达</div>
       </div>
      </template>
      <template #cell(source)="{item}">
        <div class="color333 ws-noWrp">门店取号</div>
      </template>
      <template #cell(remark)="{item}">
        <div class="ws-noWrp">
          <div class="color333">客户: 随风倒十分发士大夫的</div>
          <div class="color333">商户: 傻傻的发呆士大夫十分是</div>
        </div>
      </template>
      <template #cell(actions)="data">
        <ActionDropdown @detailBtn="openDetailDialog"></ActionDropdown>
      </template>
    </b-table>
    <Pagination
      :tableData="tableData"
      :totalRows="totalRows"
      @pagination=""
    />
    <DetailModel ref="DetailModel"></DetailModel>
  </div>
</template>

<script>
  import DetailModel from './DetailModal'
  import ActionDropdown from './ActionDropdown'

  export default {
    components: {
      DetailModel,
      ActionDropdown,
    },
    props: {
      tableColumns: {
        type: Array,
        default: () => {}
      },
      tableData: {
        type: Array,
        default: () => {}
      }
    },
    data() {
      return {
        totalRows: 0
      }
    },
    methods: {
      openDetailDialog() {
        this.$refs['DetailModel'].visible = true
      },
      closeDetailDialog() {
        this.$refs['DetailModel'].visible = false
      }
    }
  }

</script>

<style lang="scss" scoped>

</style>
