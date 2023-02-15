<template>
  <div class="default-card pt-40 pb-40 mt-12">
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
        <div class="color333 ws-noWrp">已入座</div>
      </template>
      <template #cell(tableInfo)="{item}">
        <div class="color333 ws-noWrp">已入座</div>
      </template>
      <template #cell(arrivalTime)="{item}">
        <div class="color333 ws-noWrp">已入座</div>
      </template>
      <template #cell(waitTime)="{item}">
        <div class="color333 ws-noWrp">已入座</div>
      </template>
      <template #cell(orderStatus)="{item}">
        <div class="color333 ws-noWrp">已入座</div>
      </template>
      <template #cell(source)="{item}">
        <div class="color333 ws-noWrp">门店取号</div>
      </template>
      <template #cell(remark)="{item}">
        <div class="color333 ws-noWrp">已入座</div>
      </template>
      <template #cell(actions)="{item}">
        <ActionDropdown @click="(res) => actionFun(res, item)"></ActionDropdown>
      </template>
    </b-table>
    <Pagination
      :tableData="tableData"
      :totalRows="totalRows"
      @pagination=""
    />
  </div>
</template>

<script>
  import ActionDropdown from './ActionDropdown'

  export default {
    components: {
      ActionDropdown,
    },
    props: {
      // tableData: {
      //   type: Array,
      //   default: () => []
      // }
    },
    data() {
      return {
        totalRows: 1,
        tableData: [
          {userInfo: 40, tableInfo: 'Dickerson', arrivalTime: 1673329325639, lastActive: 'Job'}
        ],
        tableColumns: [
          {key: 'userInfo', label: '设备名称'},
          {key: 'tableInfo', label: '设备类型'},
          {key: 'arrivalTime', label: '设备码'},
          {key: 'waitTime', label: '使用状态'},
          {key: 'orderStatus', label: '备注'},
          {key: 'actions' , label: '操作'},
        ],
      }
    },
    methods: {
      actionFun(res, item) {
        this.$parent.EditDeviceModalFun()
        if(item.type === 'editBtn') {

        }
      },
    }
  }

</script>

<style lang="scss" scoped>

</style>
