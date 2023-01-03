<template>
  <div class="wait">
    <WaitTabs></WaitTabs>
    <b-form class="wait--searchWrp">
      <b-row>
        <b-col cols="12" md="4">
          <b-form-group
            label-cols="4"
            label-cols-lg="2"
            label="客户信息"
            label-for="input-default"
          >
            <b-form-input
              id="input-default"
              placeholder="请输入客户名称/电话"
            />
          </b-form-group>
        </b-col>
        <b-col cols="12" md="4">
          <b-form-group
            label-cols="4"
            label-cols-lg="2"
            label="订单状态"
            label-for="input-default"
          >
            <v-select
              v-model="status"
              :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
              label="title"
              :options="statusOption"
              :clearable="false"
            />
          </b-form-group>
        </b-col>
        <b-col cols="12" md="4">
          <b-form-group
            label-cols="4"
            label-cols-lg="2"
            label="来源渠道"
            label-for="input-default"
          >
            <v-select
              v-model="source"
              :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
              label="title"
              :options="sourceOption"
              :clearable="false"
            />
          </b-form-group>
        </b-col>
      </b-row>
      <b-row>
        <b-col cols="12" md="4">
          <b-form-group
            label-cols="4"
            label-cols-lg="2"
            label="到店时间"
            label-for="input-default"
          >
            <el-date-picker
              v-model="from.picker"
              type="datetimerange"
              align="right"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              :default-time="['12:00:00', '08:00:00']">
            </el-date-picker>
          </b-form-group>
        </b-col>
        <b-col cols="12" md="2">
          <b-button
            v-ripple.400="'rgba(255, 255, 255, 0.15)'"
            variant="primary"
          >
            查询
          </b-button>
         <b-button class="resetBtn"  variant="outline-primary">重置</b-button>
        </b-col>
      </b-row>
    </b-form>
    <!--table-->
    <div class="wait--tableCard">
      <div class="wait--tableCard--header">
        <b-tabs>
          <b-tab
            :title="item.title"
            :active="item.active"
            @click="changeTableTab(index)"
            v-for="(item, index) in statusTabs"
            :key="index">
          </b-tab>
        </b-tabs>
        <TableHeader></TableHeader>
      </div>
      <b-table
        responsive="sm"
        :items="tableData"
        :fields="tableColumns"
        show-empty
        empty-text="No matching records found"
      >
        <!-- Column: Actions -->
        <template #cell(actions)="data">
          <ActionDropdown @detailBtn="openDetailDialog"></ActionDropdown>
        </template>
      </b-table>
    </div>
    <DetailModel ref="DetailModel"></DetailModel>
  </div>
</template>

<script>
  import WaitTabs from './components/WaitTabs'
  import vSelect from 'vue-select'
  import TableHeader from './components/TableHeader'
  import ActionDropdown from './components/ActionDropdown'
  import DetailModel from './components/DetailModal'

  export default {
    components: {
      WaitTabs,
      vSelect,
      TableHeader,
      ActionDropdown,
      DetailModel
    },
    data() {
      this.statusOption = [
        {title: '所有状态'},
        {title: '等位中', active: false},
        {title: '预约中', active: false},
        {title: '已签到', active: false},
        {title: '已入座', active: false},
        {title: '已过号', active: false},
        {title: '已取消', active: false},
        {title: '已删除', active: false},
        {title: '已完成', active: false},
        {title: '已过期', active: false},
      ]
      return {
        from: {
          picker: [],
        },
        status: {title: '所有状态'},
        source: {title: '所有渠道'},
        sourceOption: [
          {title: '所有渠道'}
        ],
        statusTabs: [
          {title: '全部记录', active: true},
          {title: '等位中', active: false},
          {title: '已过号', active: false},
          {title: '已取消', active: false},
        ],
        tableColumns: [
          { key: 'username', label: '客户信息' },
          { key: 'mobile', label: '桌位信息' },
          { key: 'visitNum', label: '到店时间' },
          {
            key: 'firstActive',
            label: '等待/预估时长',
          },
          {
            key: 'lastActive',
            label: '订单状态',
          },
          { key: 'actions' },
        ],
        tableData: [
          {
            username: 40, mobile: 'Dickerson', visitNum: 'Macdonald', lastActive: 'Job',
          }
        ],
      }
    },
    mounted() {

    },
    methods: {
      changeTableTab(index) {
        this.statusTabs = this.statusTabs.map((item, i) => {
          item.active = false
          if(index === i) {
            item.active = true
          }
        })
      },
      openDetailDialog() {
        this.$refs['DetailModel'].visible = true
      },
      closeDetailDialog() {
        this.$refs['DetailModel'].visible = false
      }
    }
  }

</script>

<style lang="scss">
  @import '@core/scss/vue/libs/vue-select.scss';
  @import '@/assets/scss/common';

  ::v-deep.app-content {
    padding: 0;
  }

  .wait-content {
    background-color: #F5F5F5;
  }

  .wait {
    width: 100%;
    &--searchWrp {
      width: 100%;
      padding: 32px 24px;
      background-color: #ffffff;
    }
    &--tableCard{
      width: 100%;
      margin-top: 10px;
      background-color: #ffffff;
      padding-top: 24px;
      &--header{
        width: 100%;
        display: flex;
        justify-content: space-between;
        padding: 0 24px;
        box-sizing: border-box;
      }
    }
  }

  .active {
    background-color: #ffffff;
    color: #695AFF;
  }

  .resetBtn{
    margin-left: 20px;
    background-color: #ffffff;
    border: 1px solid #E6E6E6 !important;
    color: #000000;
  }
</style>
