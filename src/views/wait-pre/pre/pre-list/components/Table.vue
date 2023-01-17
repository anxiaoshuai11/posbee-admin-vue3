<template>
  <div>
    <b-table
      class="position-relative"
      responsive="lg"
      :items="tableData"
      :fields="tableColumns"
      show-empty
      empty-text="No matching records found"
    >
      <template #cell(userInfo)="{item}">
        <div class="color333">李磊</div>
        <div class="color999">1363121212</div>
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
      <template #cell(submitTime)="{item}">
        <div class="ws-noWrp">
          <div class="color333">01 时45 分33 秒</div>
          <div style="color: #999999">10-20分钟</div>
        </div>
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
      <template #cell(actions)="data" class="ws-noWrp">
        <ActionDropdown @actionsBtn="actionsBtn"></ActionDropdown>
      </template>
    </b-table>
    <Pagination
      :tableData="tableData"
      :totalRows="totalRows"
      @pagination=""
    />
    <!--详情-->
    <DetailModel ref="DetailModel"></DetailModel>
    <!--添加和编辑-->
    <Actions ref="Actions"></Actions>
  </div>
</template>

<script>
  import DetailModel from './DetailModal'
  import ActionDropdown from './ActionDropdown'
  import Pagination from '@/components/Pagination/index.vue'
  import Actions from '../components/Actions'

  export default {
    components: {
      DetailModel,
      ActionDropdown,
      Pagination,
      Actions
    },
    data() {
      return {
        perPage: 5,
        currentPage: 1,
        totalRows: 1,
        tableColumns: [
          { key: 'userInfo', label: '客户信息' },
          { key: 'tableInfo', label: '桌位信息' },
          { key: 'arrivalTime', label: '到店时间' },
          { key: 'submitTime', label: '提交时间' },
          {key: 'orderStatus', label: '订单状态'},
          {key: 'source', label: '来源渠道'},
          {key: 'remark', label: '备注'},
          { key: 'actions' , label: '操作'},
        ],
        tableData: [
          {userInfo: 40, tableInfo: 'Dickerson', arrivalTime: 1673329325639, lastActive: 'Job'}
        ]
      }
    },
    methods: {
      actionsBtn(obj) {
        if(obj.type === 'detail') {
          this.$refs['DetailModel'].visible = true
        }else if (obj.type === 'add') {
          this.$refs['Actions'].visible = true
        }
      },
      closeDetailDialog() {
        this.$refs['DetailModel'].visible = false
      }
    }
  }

</script>

<style lang="scss" scoped>

</style>
